// apps/pythinker-web/src/composables/mainTranscripts.ts
// Per-session pool of main-agent transcript channels: the source of the main
// conversation. The active session is always resident; live sessions (busy or
// waiting on the user) stay subscribed in the background so their state keeps
// flowing to the sidebar, plus a few recently opened ones for instant switch
// back. The REST page is the only baseline: a socket reset carries no history.

import { shallowReactive, shallowRef, type ShallowRef } from 'vue';
import type { AgentTranscriptSnapshot, TranscriptOperation } from '@pymodel/transcript';
import { isDaemonApiError } from '../api/errors';
import type { PythinkerEventConnection, PythinkerWebApi } from '../api/types';
import { TranscriptChannel } from '../lib/transcriptChannel';

const MAIN_AGENT_ID = 'main';
/** Recently opened sessions kept subscribed besides the pinned ones. */
const DEFAULT_RECENT_SESSIONS = 4;
/** Pinned sessions kept subscribed; the server closes a socket past 64. */
export const MAX_PINNED_SESSIONS = 32;
const SESSION_NOT_FOUND_CODE = 40401;

export interface MainTranscriptEntry {
  readonly channel: TranscriptChannel;
  readonly version: ShallowRef<number>;
  baselineLoaded: boolean;
  resumePromise: Promise<void> | null;
  /** A gap surfaced while a refresh was in flight; re-run once it clears. */
  gapRetryPending: boolean;
  /** A non-empty reset that arrived during a refresh; it lands after the
   *  older REST page commits, never under it. */
  pendingReset: { snapshot: AgentTranscriptSnapshot; seq?: number } | null;
  /** The next refresh must replace the transcript (undo), not merge history. */
  replaceOnRefresh: boolean;
  /** REST re-reads scheduled after an empty reset or a failed resume; the
   *  backoff grows with it and caps at 15 s. */
  retries: number;
  lastTouchedSeq: number;
}

export interface MainTranscriptPoolDeps {
  api: PythinkerWebApi;
  connectEventsIfNeeded(): void;
  getEventConnection(): PythinkerEventConnection | null;
  /** Sessions that must stay subscribed past the recent-session cap (live
   *  work or the user's pending prompt). */
  isPinned?(sessionId: string): boolean;
  /** The transcript read returned not-found: the session is gone. */
  onSessionGone?(sessionId: string): void;
  /** The session's first read failed; reported once per outage. */
  onBaselineError?(sessionId: string, error: unknown): void;
  /** Entries whose transcript changed, after their version bumped. */
  onFlushed?(entries: readonly MainTranscriptEntry[]): void;
  recentSessions?: number;
}

function retryDelay(attempt: number): number {
  return Math.min(attempt * 2000, 15_000);
}

export function createMainTranscriptPool(deps: MainTranscriptPoolDeps) {
  const entries = shallowReactive(new Map<string, MainTranscriptEntry>());
  const subscribedSessions = new Set<string>();
  const recentCap = deps.recentSessions ?? DEFAULT_RECENT_SESSIONS;
  let visitSeq = 0;
  let activeSessionId: string | undefined;
  const firstReadRetryBySid = new Map<string, { attempt: number; timer: ReturnType<typeof setTimeout> | null }>();
  // A first read still in flight when the user switches away must not start
  // a retry loop nobody would cancel.
  const deactivatedSinceActivate = new Set<string>();

  // Streaming ops can land many times a second; bump versions once a frame.
  const dirtyEntries = new Set<MainTranscriptEntry>();
  let frameHandle: number | null = null;
  let taskHandle: ReturnType<typeof setTimeout> | null = null;

  function flushNotifications(): void {
    if (frameHandle !== null) {
      if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
    if (taskHandle !== null) {
      clearTimeout(taskHandle);
      taskHandle = null;
    }
    const flushed = [...dirtyEntries].filter(
      (entry) => entries.get(entry.channel.sessionId) === entry,
    );
    dirtyEntries.clear();
    for (const entry of flushed) entry.version.value += 1;
    if (flushed.length > 0) deps.onFlushed?.(flushed);
  }

  function scheduleNotification(entry: MainTranscriptEntry): void {
    dirtyEntries.add(entry);
    if (frameHandle !== null || taskHandle !== null) return;
    if (typeof requestAnimationFrame === 'function') frameHandle = requestAnimationFrame(flushNotifications);
    taskHandle = setTimeout(flushNotifications, 50);
  }

  function cancelFirstReadRetry(sessionId: string): void {
    const state = firstReadRetryBySid.get(sessionId);
    if (state !== undefined && state.timer !== null) clearTimeout(state.timer);
    firstReadRetryBySid.delete(sessionId);
  }

  function subscribeCurrent(sessionId: string, sinceSeq?: number): void {
    const connection = deps.getEventConnection();
    if (connection === null) return;
    connection.subscribeTranscript(sessionId, MAIN_AGENT_ID, sinceSeq);
    subscribedSessions.add(sessionId);
  }

  function getOrCreate(sessionId: string): MainTranscriptEntry {
    const existing = entries.get(sessionId);
    if (existing !== undefined) return existing;
    const entry: MainTranscriptEntry = {
      channel: new TranscriptChannel(
        sessionId,
        MAIN_AGENT_ID,
        (query) => deps.api.getSessionTranscript(sessionId, { ...query, agentId: MAIN_AGENT_ID }),
        () => scheduleNotification(entry),
        () => {
          if (entry.resumePromise !== null) {
            entry.gapRetryPending = true;
            return;
          }
          void refreshAndResume(entry);
        },
      ),
      version: shallowRef(0),
      baselineLoaded: false,
      resumePromise: null,
      gapRetryPending: false,
      pendingReset: null,
      replaceOnRefresh: false,
      retries: 0,
      lastTouchedSeq: 0,
    };
    entries.set(sessionId, entry);
    return entry;
  }

  /** Re-read over REST later; a same-grade resubscribe makes the server send
   *  nothing, so the client owns every recovery read. */
  function scheduleReread(entry: MainTranscriptEntry): void {
    entry.retries += 1;
    setTimeout(() => {
      if (entries.get(entry.channel.sessionId) === entry) void refreshAndResume(entry);
    }, retryDelay(entry.retries));
  }

  function landReset(entry: MainTranscriptEntry, reset: { snapshot: AgentTranscriptSnapshot; seq?: number }): void {
    entry.channel.receiveReset(reset.snapshot, reset.seq);
    entry.baselineLoaded = true;
    cancelFirstReadRetry(entry.channel.sessionId);
    subscribeCurrent(entry.channel.sessionId, entry.channel.seq);
  }

  /** Apply a reset deferred behind a read, unless a newer cursor already won. */
  function landDeferredReset(
    entry: MainTranscriptEntry,
    reset: { snapshot: AgentTranscriptSnapshot; seq?: number },
  ): void {
    const currentSeq = entry.channel.seq;
    if (reset.seq !== undefined && currentSeq !== undefined && reset.seq <= currentSeq) return;
    landReset(entry, reset);
  }

  function refreshAndResume(entry: MainTranscriptEntry): Promise<void> {
    if (entry.resumePromise !== null) return entry.resumePromise;
    const task = refreshAndResumeOnce(entry).finally(() => {
      if (entry.resumePromise !== task) return;
      entry.resumePromise = null;
      const pending = entry.pendingReset;
      entry.pendingReset = null;
      if (pending !== null && entries.get(entry.channel.sessionId) === entry) landDeferredReset(entry, pending);
      if (entry.gapRetryPending) {
        entry.gapRetryPending = false;
        void refreshAndResume(entry);
      }
    });
    entry.resumePromise = task;
    return task;
  }

  async function refreshAndResumeOnce(entry: MainTranscriptEntry): Promise<void> {
    const sessionId = entry.channel.sessionId;
    try {
      // An older-page read in flight must commit first, or it would land over
      // the fresh page afterwards.
      await entry.channel.settleOlder().catch(() => undefined);
      await entry.channel.refresh({ keepOlder: entry.replaceOnRefresh !== true });
      entry.replaceOnRefresh = false;
      entry.baselineLoaded = true;
      entry.retries = 0;
      // Flush the REST baseline before subscribing: the replay after the
      // subscribe must arrive as a later change, so its turn ends and new
      // interactions count as news rather than history.
      flushNotifications();
      if (entries.get(sessionId) === entry) {
        cancelFirstReadRetry(sessionId);
        subscribeCurrent(sessionId, entry.channel.seq);
      }
    } catch (error) {
      if (isDaemonApiError(error) && error.code === SESSION_NOT_FOUND_CODE) {
        deps.onSessionGone?.(sessionId);
        return;
      }
      if (entries.get(sessionId) !== entry) return;
      if (entry.baselineLoaded) {
        // A failed recovery read keeps the loaded transcript and tries again.
        scheduleReread(entry);
        return;
      }
      // A failed first read drops the entry so the baseline wait ends, then
      // retries in the background on a growing interval.
      entries.delete(sessionId);
      dirtyEntries.delete(entry);
      if (deactivatedSinceActivate.has(sessionId)) {
        deps.onBaselineError?.(sessionId, error);
        return;
      }
      const state = firstReadRetryBySid.get(sessionId) ?? { attempt: 0, timer: null };
      state.attempt += 1;
      firstReadRetryBySid.set(sessionId, state);
      if (state.attempt === 1) deps.onBaselineError?.(sessionId, error);
      else console.warn('[pythinker-web] transcript baseline retry failed', { sessionId, attempt: state.attempt });
      state.timer = setTimeout(() => {
        state.timer = null;
        if (firstReadRetryBySid.get(sessionId) !== state || entries.has(sessionId)) return;
        void refreshAndResume(getOrCreate(sessionId));
      }, retryDelay(state.attempt));
    }
  }

  function unsubscribe(sessionId: string): void {
    if (subscribedSessions.delete(sessionId)) {
      deps.getEventConnection()?.unsubscribeTranscript(sessionId, [MAIN_AGENT_ID]);
    }
  }

  /** Keep the active session, every pinned session (up to the cap) and the
   *  most recently opened others; drop the rest. */
  function trimResident(): void {
    const sorted = [...entries.values()].toSorted((a, b) => b.lastTouchedSeq - a.lastTouchedSeq);
    let pinned = 0;
    let recent = 0;
    for (const entry of sorted) {
      const sessionId = entry.channel.sessionId;
      if (sessionId === activeSessionId) continue;
      if (deps.isPinned?.(sessionId) === true && pinned < MAX_PINNED_SESSIONS) {
        pinned += 1;
        continue;
      }
      if (recent < recentCap) {
        recent += 1;
        continue;
      }
      entries.delete(sessionId);
      dirtyEntries.delete(entry);
      unsubscribe(sessionId);
    }
  }

  function activate(sessionId: string): MainTranscriptEntry {
    deps.connectEventsIfNeeded();
    cancelFirstReadRetry(sessionId);
    deactivatedSinceActivate.delete(sessionId);
    activeSessionId = sessionId;
    const entry = getOrCreate(sessionId);
    visitSeq += 1;
    entry.lastTouchedSeq = visitSeq;
    if (entry.baselineLoaded) subscribeCurrent(sessionId, entry.channel.seq);
    else void refreshAndResume(entry);
    trimResident();
    return entry;
  }

  /** The user switched away; the subscription stays until the trim drops it. */
  function deactivate(sessionId: string): void {
    if (activeSessionId === sessionId) activeSessionId = undefined;
    cancelFirstReadRetry(sessionId);
    deactivatedSinceActivate.add(sessionId);
    trimResident();
  }

  /** Keep a background session subscribed while it is live (no-op when
   *  already resident); the cold read builds its baseline. */
  function retain(sessionId: string): void {
    if (entries.has(sessionId)) return;
    deps.connectEventsIfNeeded();
    deactivatedSinceActivate.delete(sessionId);
    const entry = getOrCreate(sessionId);
    visitSeq += 1;
    entry.lastTouchedSeq = visitSeq;
    void refreshAndResume(entry);
    trimResident();
  }

  function receiveReset(sessionId: string, snapshot: AgentTranscriptSnapshot, seq?: number): void {
    const entry = entries.get(sessionId);
    if (entry === undefined) return;
    // An items-empty reset carries no history and never becomes the baseline:
    // re-read over REST instead (it builds or re-anchors the baseline).
    if (snapshot.items.length === 0) {
      scheduleReread(entry);
      return;
    }
    if (entry.resumePromise !== null) {
      entry.pendingReset = { snapshot, seq };
      return;
    }
    if (entry.channel.loadingOlder) {
      entry.pendingReset = { snapshot, seq };
      void entry.channel
        .settleOlder()
        .catch(() => undefined)
        .then(() => {
          if (entry.resumePromise !== null) return;
          const pending = entry.pendingReset;
          entry.pendingReset = null;
          if (pending !== null && entries.get(sessionId) === entry) landDeferredReset(entry, pending);
        });
      return;
    }
    entry.channel.receiveReset(snapshot, seq);
    entry.baselineLoaded = true;
    cancelFirstReadRetry(sessionId);
  }

  function applyOps(sessionId: string, ops: TranscriptOperation[], seq?: number): boolean {
    const entry = entries.get(sessionId);
    if (entry === undefined) return true;
    return entry.channel.applyOps(ops, seq);
  }

  function forgetSession(sessionId: string): void {
    cancelFirstReadRetry(sessionId);
    deactivatedSinceActivate.delete(sessionId);
    if (activeSessionId === sessionId) activeSessionId = undefined;
    const entry = entries.get(sessionId);
    if (entry !== undefined) {
      entries.delete(sessionId);
      dirtyEntries.delete(entry);
    }
    unsubscribe(sessionId);
  }

  return {
    getEntry: (sessionId: string) => entries.get(sessionId),
    activate,
    deactivate,
    retain,
    receiveReset,
    applyOps,
    forgetSession,
    trimResident,
    /** The next refresh replaces the transcript instead of keeping older pages. */
    prepareReplace(sessionId: string): void {
      const entry = entries.get(sessionId);
      if (entry === undefined) return;
      entry.replaceOnRefresh = true;
      if (entry.resumePromise !== null) entry.gapRetryPending = true;
    },
    /** Serialize an out-of-band refresh (after undo) through the resume path. */
    refreshSession(sessionId: string): Promise<void> {
      const entry = entries.get(sessionId);
      return entry === undefined ? Promise.resolve() : refreshAndResume(entry);
    },
    /** Resolves once the session's first page landed, or its entry is gone. */
    whenBaseline(sessionId: string): Promise<void> {
      const entry = entries.get(sessionId);
      if (entry === undefined || entry.baselineLoaded) return Promise.resolve();
      return (entry.resumePromise ?? refreshAndResume(entry)).catch(() => undefined);
    },
    subscribedSessions: subscribedSessions as ReadonlySet<string>,
  };
}

export type MainTranscriptPool = ReturnType<typeof createMainTranscriptPool>;
