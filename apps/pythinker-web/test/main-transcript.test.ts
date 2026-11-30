import type { AgentTranscriptSnapshot, TranscriptTurn } from '@pymodel/transcript';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AppTranscriptPage, PythinkerEventConnection, PythinkerWebApi } from '../src/api/types';
import { DaemonApiError } from '../src/api/errors';
import { createMainTranscriptPool } from '../src/composables/mainTranscripts';
import { echoedPromptIds, observeMainTranscript } from '../src/lib/mainTranscriptEdges';
import { interactionToApproval, mainTranscriptToTurns } from '../src/lib/mainTranscriptToTurns';
import { TranscriptChannel } from '../src/lib/transcriptChannel';

function turn(id: string, ordinal: number, state: TranscriptTurn['state'], extra: Partial<TranscriptTurn> = {}): TranscriptTurn {
  return {
    kind: 'turn',
    turnId: id,
    ordinal,
    state,
    origin: { kind: 'user' },
    prompt: `prompt ${id}`,
    steps: [
      {
        kind: 'step',
        stepId: `${id}_step`,
        turnId: id,
        ordinal: 1,
        state: state === 'running' ? 'running' : 'completed',
        frames: [{ kind: 'text', frameId: `${id}_text`, role: 'assistant', text: `answer ${id}` }],
      },
    ],
    ...extra,
  } as TranscriptTurn;
}

function snapshot(items: TranscriptTurn[], extra: Partial<AgentTranscriptSnapshot> = {}): AgentTranscriptSnapshot {
  return {
    items,
    tasks: [],
    interactions: [],
    attachments: [],
    todos: [],
    prompts: [],
    meta: {},
    hasMoreOlder: false,
    ...extra,
  };
}

describe('observeMainTranscript', () => {
  it('reports no edges for the baseline, then the end of a running turn', () => {
    const first = observeMainTranscript(undefined, snapshot([turn('t1', 1, 'completed'), turn('t2', 2, 'running')]));
    expect(first.edges).toEqual([]);

    const next = observeMainTranscript(first.state, snapshot([turn('t1', 1, 'completed'), turn('t2', 2, 'completed')]));
    expect(next.edges).toEqual([{ kind: 'turnEnded', turnId: 't2', state: 'completed' }]);
  });

  it('reports a turn that started and ended between observations, but not an older page', () => {
    const base = observeMainTranscript(undefined, snapshot([turn('t5', 5, 'completed')]));
    const next = observeMainTranscript(
      base.state,
      snapshot([turn('t4', 4, 'completed'), turn('t5', 5, 'completed'), turn('t6', 6, 'failed')]),
    );
    expect(next.edges).toEqual([
      { kind: 'turnStarted', turnId: 't6' },
      { kind: 'turnEnded', turnId: 't6', state: 'failed' },
    ]);
  });

  it('reports a prompt that settled without a turn', () => {
    const base = observeMainTranscript(undefined, snapshot([], { prompts: [{ promptId: 'p1', status: 'queued', createdAt: 'x' }] }));
    const next = observeMainTranscript(base.state, snapshot([], { prompts: [{ promptId: 'p1', status: 'blocked', createdAt: 'x' }] }));
    expect(next.edges).toEqual([{ kind: 'promptSettled', promptId: 'p1', status: 'blocked' }]);
  });

  it('treats started, steered and finished prompts as shown, queued ones as not', () => {
    const steered = turn('t1', 1, 'running');
    steered.steps[0]!.frames.push({ kind: 'text', frameId: 'steer', role: 'user', text: 'more', promptIds: ['p_steer'] } as never);
    const ids = echoedPromptIds(
      snapshot([{ ...steered, triggerPromptId: 'p_turn' }], {
        prompts: [
          { promptId: 'p_queued', status: 'queued', createdAt: 'x' },
          { promptId: 'p_done', status: 'aborted', createdAt: 'x' },
        ],
      }),
    );
    expect([...ids].toSorted()).toEqual(['p_done', 'p_steer', 'p_turn']);
  });
});

describe('mainTranscriptToTurns', () => {
  it('renders prompts and answers', () => {
    const turns = mainTranscriptToTurns(
      snapshot([turn('t1', 1, 'running')], {
        interactions: [
          {
            interactionId: 'i1',
            interactionKind: 'approval',
            toolCallId: 'call_1',
            state: 'pending',
            request: { toolName: 'Bash', action: 'run', display: { kind: 'command', command: 'ls' } },
          },
        ],
      }),
      { sessionId: 's1', getFileUrl: (id) => `/files/${id}` },
    );
    expect(turns[0]).toMatchObject({ role: 'user', text: 'prompt t1' });
    expect(turns[1]).toMatchObject({ role: 'assistant', text: 'answer t1' });
  });

  it('renders a steered user message even when the frame has no task', () => {
    const steered = turn('t1', 1, 'completed');
    steered.steps[0]!.frames.push({
      kind: 'text',
      frameId: 't1.1.steer',
      role: 'user',
      text: 'more',
      promptIds: ['p_steer'],
    } as never);
    const turns = mainTranscriptToTurns(snapshot([steered]), {
      sessionId: 's1',
      getFileUrl: (id) => `/files/${id}`,
    });
    expect(turns.some((candidate) => candidate.role === 'user' && candidate.text === 'more')).toBe(true);
  });

  it('turns only a pending approval interaction into an approval card', () => {
    const pending = {
      interactionId: 'i1',
      interactionKind: 'approval' as const,
      toolCallId: 'call_1',
      state: 'pending' as const,
      request: { toolName: 'Bash', action: 'run', display: { kind: 'command' }, turnId: 2 },
    };
    expect(interactionToApproval(pending, 's1')).toMatchObject({
      approvalId: 'i1',
      sessionId: 's1',
      toolCallId: 'call_1',
      toolName: 'Bash',
      action: 'run',
      turnId: 2,
    });
    expect(interactionToApproval({ ...pending, state: 'approved' }, 's1')).toBeUndefined();
  });
});

describe('createMainTranscriptPool', () => {
  let pages: Array<() => Promise<AppTranscriptPage>>;
  const page = (items: TranscriptTurn[], seq: number): AppTranscriptPage => ({
    agentId: 'main',
    snapshot: snapshot(items),
    agents: [],
    pendingInteractions: [],
    seq,
  });

  function setup(extra: { isPinned?: (sid: string) => boolean; recentSessions?: number } = {}) {
    const conn = { subscribeTranscript: vi.fn(), unsubscribeTranscript: vi.fn() };
    const api = { getSessionTranscript: vi.fn(() => (pages.shift() ?? (() => Promise.resolve(page([], 0))))()) };
    const onSessionGone = vi.fn();
    const pool = createMainTranscriptPool({
      api: api as unknown as PythinkerWebApi,
      connectEventsIfNeeded: () => {},
      getEventConnection: () => conn as unknown as PythinkerEventConnection,
      onSessionGone,
      ...extra,
    });
    return { pool, conn, api, onSessionGone };
  }

  beforeEach(() => {
    pages = [];
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('subscribes from the REST page seq once the baseline landed', async () => {
    pages.push(() => Promise.resolve(page([turn('t1', 1, 'completed')], 7)));
    const { pool, conn } = setup();

    pool.activate('s1');
    await pool.whenBaseline('s1');

    expect(pool.getEntry('s1')?.baselineLoaded).toBe(true);
    expect(pool.getEntry('s1')?.channel.snapshot.items).toHaveLength(1);
    expect(conn.subscribeTranscript).toHaveBeenCalledWith('s1', 'main', 7);
  });

  it('never takes an empty reset as history and re-reads over REST instead', async () => {
    pages.push(() => Promise.resolve(page([turn('t1', 1, 'completed')], 3)));
    pages.push(() => Promise.resolve(page([turn('t1', 1, 'completed'), turn('t2', 2, 'completed')], 9)));
    const { pool, api } = setup();
    pool.activate('s1');
    await pool.whenBaseline('s1');

    pool.receiveReset('s1', snapshot([]), 9);
    expect(pool.getEntry('s1')?.channel.snapshot.items).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(2000);

    expect(api.getSessionTranscript).toHaveBeenCalledTimes(2);
    expect(pool.getEntry('s1')?.channel.snapshot.items).toHaveLength(2);
  });

  it('re-reads after a seq gap', async () => {
    pages.push(() => Promise.resolve(page([turn('t1', 1, 'running')], 3)));
    const { pool, api } = setup();
    pool.activate('s1');
    await pool.whenBaseline('s1');

    pool.applyOps('s1', [], 5);
    await vi.advanceTimersByTimeAsync(0);

    expect(api.getSessionTranscript).toHaveBeenCalledTimes(2);
  });

  it('reports a session the server no longer knows', async () => {
    pages.push(() => Promise.reject(new DaemonApiError({ code: 40401, msg: 'gone', requestId: 'r' })));
    const { pool, onSessionGone } = setup();

    pool.activate('s1');
    await pool.whenBaseline('s1');

    expect(onSessionGone).toHaveBeenCalledWith('s1');
  });

  it('keeps live sessions subscribed past the recent-session cap', async () => {
    pages.push(() => Promise.resolve(page([turn('live', 1, 'completed')], 4)));
    pages.push(() => Promise.resolve(page([], 0)));
    pages.push(() => Promise.resolve(page([], 0)));
    const { pool, conn } = setup({ isPinned: (sid) => sid === 'live', recentSessions: 0 });
    pool.retain('live');
    await pool.whenBaseline('live');
    expect(conn.subscribeTranscript).toHaveBeenCalledWith('live', 'main', 4);

    pool.activate('idle');
    await pool.whenBaseline('idle');
    pool.activate('other');

    expect(pool.getEntry('live')).toBeDefined();
    expect(pool.getEntry('idle')).toBeUndefined();
    expect(conn.unsubscribeTranscript).toHaveBeenCalledWith('idle', ['main']);
    expect(conn.unsubscribeTranscript).not.toHaveBeenCalledWith('live', ['main']);
  });

  it('retries the first read of a retained live session', async () => {
    pages.push(() => Promise.reject(new Error('503')));
    pages.push(() => Promise.resolve(page([turn('t1', 1, 'completed')], 2)));
    const { pool } = setup();

    pool.retain('s1');
    await pool.whenBaseline('s1');
    expect(pool.getEntry('s1')).toBeUndefined();

    await vi.advanceTimersByTimeAsync(2000);
    expect(pool.getEntry('s1')?.baselineLoaded).toBe(true);
  });

  it('drops a deferred reset older than the refresh cursor', async () => {
    let resolvePage!: (value: AppTranscriptPage) => void;
    pages.push(() => new Promise((resolve) => {
      resolvePage = resolve;
    }));
    const { pool } = setup();

    pool.activate('s1');
    await Promise.resolve();
    await Promise.resolve();
    pool.receiveReset('s1', snapshot([turn('stale', 0, 'completed')]), 5);
    resolvePage({
      agentId: 'main',
      snapshot: snapshot([turn('fresh', 1, 'completed')]),
      agents: [],
      pendingInteractions: [],
      seq: 11,
    });
    await pool.whenBaseline('s1');

    const entry = pool.getEntry('s1');
    expect(entry?.channel.seq).toBe(11);
    expect(entry?.channel.snapshot.items.some(
      (item) => item.kind === 'turn' && item.turnId === 'fresh',
    )).toBe(true);
    expect(entry?.channel.snapshot.items.some(
      (item) => item.kind === 'turn' && item.turnId === 'stale',
    )).toBe(false);
  });
});

describe('TranscriptChannel', () => {
  it('keeps a tail refresh error until a baseline read recovers', async () => {
    let call = 0;
    const pages = [
      {
        agentId: 'main',
        snapshot: snapshot([turn('t1', 1, 'completed')], { hasMoreOlder: true }),
        agents: [],
        pendingInteractions: [],
        seq: 1,
      },
      null,
      {
        agentId: 'main',
        snapshot: snapshot([turn('t0', 0, 'completed')], { hasMoreOlder: false }),
        agents: [],
        pendingInteractions: [],
        seq: undefined,
      },
      {
        agentId: 'main',
        snapshot: snapshot([turn('t1', 1, 'completed')], { hasMoreOlder: false }),
        agents: [],
        pendingInteractions: [],
        seq: 2,
      },
    ];
    const channel = new TranscriptChannel(
      's1',
      'main',
      () => {
        const page = pages[call++];
        return page === null ? Promise.reject(new Error('tail failed')) : Promise.resolve(page!);
      },
      () => {},
      () => {},
    );

    await channel.refresh();
    await expect(channel.refresh()).rejects.toThrow('tail failed');
    expect(channel.refreshError).toBe(true);

    await channel.loadOlder();
    expect(channel.refreshError).toBe(true);

    await channel.refresh();
    expect(channel.refreshError).toBe(false);
  });

  it('keeps loaded older items on a merge refresh and drops them on replace', async () => {
    const pages = [
      {
        agentId: 'main',
        snapshot: snapshot([turn('t1', 1, 'completed')], { hasMoreOlder: true }),
        agents: [],
        pendingInteractions: [],
        seq: 1,
      },
      {
        agentId: 'main',
        snapshot: snapshot([turn('t0', 0, 'completed')], { hasMoreOlder: false }),
        agents: [],
        pendingInteractions: [],
        seq: undefined,
      },
      {
        agentId: 'main',
        snapshot: snapshot([turn('t1', 1, 'completed')], { hasMoreOlder: false }),
        agents: [],
        pendingInteractions: [],
        seq: 2,
      },
      {
        agentId: 'main',
        snapshot: snapshot([turn('t1', 1, 'completed')], { hasMoreOlder: false }),
        agents: [],
        pendingInteractions: [],
        seq: 3,
      },
    ];
    let call = 0;
    const channel = new TranscriptChannel(
      's1',
      'main',
      () => Promise.resolve(pages[call++]!),
      () => {},
      () => {},
    );

    await channel.refresh();
    await channel.loadOlder();
    expect(channel.snapshot.items.some((item) => item.kind === 'turn' && item.turnId === 't0')).toBe(true);

    await channel.refresh({ keepOlder: true });
    expect(channel.snapshot.items.some((item) => item.kind === 'turn' && item.turnId === 't0')).toBe(true);

    await channel.refresh({ keepOlder: false });
    expect(channel.snapshot.items.some((item) => item.kind === 'turn' && item.turnId === 't0')).toBe(false);
  });
});
