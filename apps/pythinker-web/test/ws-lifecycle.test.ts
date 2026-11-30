// apps/pythinker-web/test/ws-lifecycle.test.ts
// Focused coverage of DaemonEventSocket reconnect + staleness detection, the
// foreground recovery path added so a frozen/backgrounded tab can recover
// without a full page reload.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DaemonEventSocket, type DaemonEventSocketHandlers } from '../src/api/daemon/ws';

class FakeWebSocket {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static instances: FakeWebSocket[] = [];

  readyState = FakeWebSocket.OPEN;
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: unknown }) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: ((ev?: { code: number; reason: string; wasClean: boolean }) => void) | null = null;
  sent: string[] = [];
  closeCalls: Array<{ code?: number; reason?: string }> = [];

  constructor(
    public readonly url: string,
    public readonly protocols?: string | string[],
  ) {
    FakeWebSocket.instances.push(this);
  }

  send(data: string): void {
    this.sent.push(data);
  }

  close(code?: number, reason?: string): void {
    this.closeCalls.push({ code, reason });
    this.readyState = FakeWebSocket.CLOSED;
  }

  emitMessage(frame: unknown): void {
    this.onmessage?.({ data: JSON.stringify(frame) });
  }
}

function makeHandlers(): DaemonEventSocketHandlers & { states: boolean[] } {
  const states: boolean[] = [];
  return {
    states,
    onWireEvent: () => {},
    onResync: () => {},
    onConnectionState: (connected) => states.push(connected),
    onError: () => {},
  };
}

const WS_URL = 'ws://example.test/ws';
const CLIENT_ID = 'client_test';

// Frames the socket understands; only `type` (+ friends) matters here.
const SERVER_HELLO = {
  type: 'server_hello',
  payload: {
    ws_connection_id: 'conn_1',
    protocol_version: 1,
    heartbeat_ms: 30_000,
    max_event_buffer_size: 1000,
    capabilities: {},
  },
};

describe('DaemonEventSocket reconnect + staleness', () => {
  let originalWebSocket: typeof globalThis.WebSocket;

  beforeEach(() => {
    FakeWebSocket.instances = [];
    originalWebSocket = globalThis.WebSocket;
    globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
  });

  afterEach(() => {
    globalThis.WebSocket = originalWebSocket;
    vi.useRealTimers();
  });

  it('reconnect() closes the old socket, detaches it, and opens a new one', () => {
    const handlers = makeHandlers();
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    const first = FakeWebSocket.instances[0]!;
    first.emitMessage(SERVER_HELLO);
    expect(handlers.states).toEqual([true]);

    socket.reconnect();

    expect(first.closeCalls).toEqual([{ code: 1000, reason: 'reconnect' }]);
    // Old socket is fully detached so its late onclose cannot clobber the new.
    expect(first.onclose).toBeNull();
    expect(first.onmessage).toBeNull();
    // A fresh socket was created, and we reported the transient disconnect.
    expect(FakeWebSocket.instances).toHaveLength(2);
    expect(handlers.states).toEqual([true, false]);

    // A late onclose from the stale socket must NOT schedule another connect.
    first.onclose?.({ code: 1000, reason: 'reconnect', wasClean: true });
    expect(FakeWebSocket.instances).toHaveLength(2);
  });

  it('reconnect() is a no-op after close()', () => {
    const handlers = makeHandlers();
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    socket.close();
    socket.reconnect();
    expect(FakeWebSocket.instances).toHaveLength(1);
  });

  it('health() flips stale after a long silence and clears on the next frame', () => {
    vi.useFakeTimers();
    const handlers = makeHandlers();
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    const first = FakeWebSocket.instances[0]!;
    first.emitMessage(SERVER_HELLO);

    // Threshold = max(2 * 30_000, 30_000 floor) = 60s.
    expect(socket.health().stale).toBe(false);

    vi.advanceTimersByTime(61_000);
    expect(socket.health().stale).toBe(true);

    // Any received frame (e.g. a server ping) proves the link is alive again.
    first.emitMessage({ type: 'ping', payload: { nonce: 'n1' } });
    expect(socket.health().stale).toBe(false);
  });

  it('health().open reflects the underlying readyState', () => {
    const handlers = makeHandlers();
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    const first = FakeWebSocket.instances[0]!;
    expect(socket.health().open).toBe(true);
    first.readyState = FakeWebSocket.CLOSING;
    expect(socket.health().open).toBe(false);
  });

  it('advertises Expert Talk V1 in client_hello', () => {
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, makeHandlers());
    socket.connect();
    const first = FakeWebSocket.instances[0]!;

    first.emitMessage(SERVER_HELLO);

    expect(JSON.parse(first.sent[0]!)).toMatchObject({
      type: 'client_hello',
      payload: { client_capabilities: { expert_talk_v1: true } },
    });
  });

  it('subscribes to and receives one subagent transcript stream', () => {
    const handlers = {
      ...makeHandlers(),
      onTranscriptReset: vi.fn(),
      onTranscriptOps: vi.fn(() => true),
    };
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    socket.subscribeTranscript('session_1', 'agent_1', 7);
    const first = FakeWebSocket.instances[0]!;
    first.emitMessage(SERVER_HELLO);

    expect(first.sent.map((frame) => JSON.parse(frame))).toContainEqual({
      type: 'subscribe_v2',
      id: 'c_2',
      payload: {
        session_id: 'session_1',
        transcript: { agent_1: 'delta' },
        transcript_since: { agent_1: 7 },
      },
    });

    first.emitMessage({
      type: 'transcript.reset',
      session_id: 'session_1',
      payload: {
        agent_id: 'agent_1',
        snapshot: {
          items: [],
          tasks: [],
          interactions: [],
          attachments: [],
          todos: [],
          prompts: [],
          meta: { activity: 'idle' },
        },
        has_more_older: false,
        seq: 8,
      },
    });

    expect(handlers.onTranscriptReset).toHaveBeenCalledWith(
      'session_1',
      'agent_1',
      expect.objectContaining({ hasMoreOlder: false }),
      8,
    );
  });
});

describe('DaemonEventSocket frame boundary', () => {
  let originalWebSocket: typeof globalThis.WebSocket;

  beforeEach(() => {
    FakeWebSocket.instances = [];
    originalWebSocket = globalThis.WebSocket;
    globalThis.WebSocket = FakeWebSocket as unknown as typeof WebSocket;
  });

  afterEach(() => {
    globalThis.WebSocket = originalWebSocket;
  });

  function connectWith(
    handlers: DaemonEventSocketHandlers,
  ): FakeWebSocket {
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    return FakeWebSocket.instances[0]!;
  }

  it('reports a throwing frame handler as a process error that names the frame type', () => {
    const onError = vi.fn();
    const ws = connectWith({
      ...makeHandlers(),
      onWireEvent: () => {
        throw new Error('handler exploded');
      },
      onError,
    });

    ws.onmessage?.({ data: JSON.stringify({
      type: 'event.config.changed',
      session_id: 's1',
      seq: 1,
      timestamp: '2026-01-01T00:00:00.000Z',
      payload: { changed_fields: ['models'] },
    }) });

    expect(onError).toHaveBeenCalledOnce();
    const [, message] = onError.mock.calls[0]!;
    expect(message).toContain('Failed to process WS frame (type: event.config.changed)');
    expect(message).toContain('handler exploded');
    expect(message).not.toContain('Failed to parse WS frame');
  });

  it('reports garbage JSON as a parse failure, not a process failure', () => {
    const onError = vi.fn();
    const ws = connectWith({ ...makeHandlers(), onError });

    ws.onmessage?.({ data: 'not-json-at-all' });

    expect(onError).toHaveBeenCalledOnce();
    const [, message] = onError.mock.calls[0]!;
    expect(message).toContain('Failed to parse WS frame');
    expect(message).not.toContain('Failed to process WS frame');
  });

  it('drops frames without a string type or object payload without reporting', () => {
    const onError = vi.fn();
    const onWireEvent = vi.fn();
    const handlers = makeHandlers();
    handlers.onError = onError;
    handlers.onWireEvent = onWireEvent;
    const socket = new DaemonEventSocket(WS_URL, CLIENT_ID, handlers);
    socket.connect();
    const ws = FakeWebSocket.instances[0]!;

    ws.onmessage?.({ data: JSON.stringify({ seq: 1, payload: {} }) });
    ws.onmessage?.({ data: JSON.stringify({ type: 'event.config.changed', payload: 'not-an-object' }) });
    ws.onmessage?.({ data: 'null' });

    expect(onWireEvent).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it('merges every agent of a session into one transcript subscription', () => {
    const direct = new DaemonEventSocket(WS_URL, CLIENT_ID, makeHandlers());
    direct.connect();
    const live = FakeWebSocket.instances.at(-1)!;
    live.emitMessage(SERVER_HELLO);
    live.sent = [];

    direct.subscribeTranscript('s1', 'main', 3);
    let frame = JSON.parse(live.sent.at(-1)!);
    expect(frame.type).toBe('subscribe_v2');
    expect(frame.payload.transcript).toEqual({ main: 'delta' });
    expect(frame.payload.transcript_since).toEqual({ main: 3 });

    direct.subscribeTranscript('s1', 'sub1', 7);
    frame = JSON.parse(live.sent.at(-1)!);
    expect(frame.payload.transcript).toEqual({ main: 'delta', sub1: 'delta' });
    expect(frame.payload.transcript_since).toEqual({ sub1: 7 });

    direct.unsubscribeTranscript('s1', ['main']);
    frame = JSON.parse(live.sent.at(-1)!);
    expect(frame.type).toBe('unsubscribe_v2');
    expect(frame.payload.agent_ids).toEqual(['main']);

    direct.subscribeTranscript('s1', 'main');
    frame = JSON.parse(live.sent.at(-1)!);
    expect(frame.payload.transcript).toEqual({ sub1: 'delta', main: 'delta' });
    expect(frame.payload.transcript_since).toBeUndefined();
  });

  it('resends every transcript agent after a reconnect', () => {
    const direct = new DaemonEventSocket(WS_URL, CLIENT_ID, makeHandlers());
    direct.connect();
    const first = FakeWebSocket.instances.at(-1)!;
    first.emitMessage(SERVER_HELLO);
    first.sent = [];
    direct.subscribeTranscript('s1', 'main', 3);
    direct.subscribeTranscript('s1', 'sub1', 7);

    direct.reconnect();
    const second = FakeWebSocket.instances.at(-1)!;
    second.emitMessage(SERVER_HELLO);

    const frame = second.sent
      .map((raw) => JSON.parse(raw))
      .find((candidate) => candidate.type === 'subscribe_v2');
    expect(frame.payload.transcript).toEqual({ main: 'delta', sub1: 'delta' });
    expect(frame.payload.transcript_since).toEqual({ main: 3, sub1: 7 });
  });
});
