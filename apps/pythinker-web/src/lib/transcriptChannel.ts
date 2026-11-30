// apps/pythinker-web/src/lib/transcriptChannel.ts
// One agent's transcript: a REST page baseline plus live ops from the event
// socket, with seq gap detection and older-page loading.

import {
  AgentTranscript,
  itemId,
  type AgentDescriptor,
  type AgentTranscriptSnapshot,
  type TranscriptOperation,
} from '@pymodel/transcript';
import type { AppTranscriptPage } from '../api/types';

const DEFAULT_PAGE_SIZE = 20;

export interface TranscriptChannelView {
  readonly sessionId: string;
  readonly agentId: string;
  readonly snapshot: AgentTranscriptSnapshot;
  readonly agents: AgentDescriptor[];
  readonly seq: number | undefined;
  readonly loading: boolean;
  readonly loadingOlder: boolean;
  readonly loadOlderError: boolean;
  readonly refreshError: boolean;
  refresh(): Promise<void>;
  loadOlder(): Promise<void>;
  settleOlder(): Promise<void>;
}

export class TranscriptChannel implements TranscriptChannelView {
  private readonly transcript: AgentTranscript;
  private refreshPromise: Promise<void> | null = null;
  private buffered: Array<{ ops: TranscriptOperation[]; seq?: number }> = [];
  private agentsValue: AgentDescriptor[] = [];
  private seqValue?: number;
  private loadingOlderValue = false;
  private loadOlderErrorValue = false;
  private refreshErrorValue = false;
  private loadOlderTask: Promise<void> | undefined;

  constructor(
    readonly sessionId: string,
    readonly agentId: string,
    private readonly fetchPage: (input: {
      beforeTurn?: string;
      pageSize: number;
    }) => Promise<AppTranscriptPage>,
    private readonly onChange: () => void,
    private readonly onGap: () => void,
  ) {
    this.transcript = new AgentTranscript(agentId);
  }

  get snapshot() {
    return this.transcript.snapshot();
  }

  get agents() {
    return this.agentsValue;
  }

  get seq() {
    return this.seqValue;
  }

  get loading() {
    return this.refreshPromise !== null;
  }

  get loadingOlder() {
    return this.loadingOlderValue;
  }

  get loadOlderError() {
    return this.loadOlderErrorValue;
  }

  get refreshError() {
    return this.refreshErrorValue;
  }

  refresh(opts: { keepOlder?: boolean } = {}): Promise<void> {
    if (this.refreshPromise !== null) return this.refreshPromise;
    this.refreshErrorValue = false;
    const request = this.fetchPage({ pageSize: DEFAULT_PAGE_SIZE })
      .then((page) =>
        this.applyPage(page, {
          replaceItems: opts.keepOlder !== true,
          updateSeq: true,
        }),
      )
      .catch((error: unknown) => {
        this.refreshErrorValue = true;
        throw error;
      })
      .finally(() => {
        this.refreshPromise = null;
        this.flushBuffered();
        this.onChange();
      });
    this.refreshPromise = request;
    this.onChange();
    return request;
  }

  receiveReset(
    snapshot: AgentTranscriptSnapshot,
    seq?: number,
    opts: { clearRefreshError?: boolean } = {},
  ): void {
    this.transcript.receive([{ op: 'reset', agentId: this.agentId, snapshot }]);
    if (seq !== undefined) this.seqValue = seq;
    if (opts.clearRefreshError !== false) this.refreshErrorValue = false;
    this.onChange();
  }

  applyOps(ops: TranscriptOperation[], seq?: number): boolean {
    if (this.refreshPromise !== null || this.loadingOlderValue) {
      this.buffered.push({ ops, seq });
      return false;
    }
    if (seq !== undefined && this.seqValue !== undefined) {
      if (seq <= this.seqValue) return true;
      if (seq !== this.seqValue + 1) {
        this.onGap();
        return false;
      }
    }
    const applied = this.transcript.apply(ops);
    if (seq !== undefined) this.seqValue = seq;
    if (applied.gap !== undefined) this.onGap();
    if (applied.accepted.length > 0) this.onChange();
    return applied.gap === undefined;
  }

  async loadOlder(): Promise<void> {
    if (!this.snapshot.hasMoreOlder || this.loadingOlderValue) return;
    const firstTurn = this.snapshot.items.find((item) => item.kind === 'turn');
    if (firstTurn?.kind !== 'turn') return;
    const task = this.loadOlderOnce(firstTurn.turnId);
    this.loadOlderTask = task;
    try {
      await task;
    } finally {
      if (this.loadOlderTask === task) this.loadOlderTask = undefined;
    }
  }

  /** Wait for an older-page read in flight, so a refresh commits after it. */
  settleOlder(): Promise<void> {
    return this.loadOlderTask ?? Promise.resolve();
  }

  private async loadOlderOnce(turnId: string): Promise<void> {
    this.loadingOlderValue = true;
    this.loadOlderErrorValue = false;
    this.onChange();
    try {
      const page = await this.fetchPage({
        beforeTurn: turnId,
        pageSize: DEFAULT_PAGE_SIZE,
      });
      this.applyPage(page, { replaceItems: false, updateSeq: false });
    } catch (error) {
      this.loadOlderErrorValue = true;
      throw error;
    } finally {
      this.loadingOlderValue = false;
      this.flushBuffered();
      this.onChange();
    }
  }

  private applyPage(
    page: AppTranscriptPage,
    opts: { replaceItems: boolean; updateSeq: boolean },
  ): void {
    this.agentsValue = page.agents;
    const current = this.snapshot;
    const snapshot = opts.replaceItems
      ? page.snapshot
      : {
          ...page.snapshot,
          items: mergeItems(page.snapshot.items, current.items),
          hasMoreOlder: page.snapshot.hasMoreOlder,
        };
    this.receiveReset(snapshot, opts.updateSeq ? page.seq : undefined, {
      clearRefreshError: opts.updateSeq,
    });
  }

  private flushBuffered(): void {
    const buffered = this.buffered;
    this.buffered = [];
    for (const batch of buffered) this.applyOps(batch.ops, batch.seq);
  }
}

function mergeItems(
  older: AgentTranscriptSnapshot['items'],
  current: AgentTranscriptSnapshot['items'],
): AgentTranscriptSnapshot['items'] {
  const seen = new Set<string>();
  const merged = [];
  for (const item of [...older, ...current]) {
    const id = itemId(item);
    if (seen.has(id)) continue;
    seen.add(id);
    merged.push(item);
  }
  return merged;
}

