import type { AgentTranscriptSnapshot, TranscriptOperation } from '@pymodel/transcript';
import { shallowRef, type ShallowRef } from 'vue';
import type { PythinkerEventConnection, PythinkerWebApi } from '../api/types';
import { TranscriptChannel, type TranscriptChannelView } from '../lib/transcriptChannel';

export type AuxiliaryTranscriptChannel = TranscriptChannelView;

export interface AuxiliaryTranscriptEntry {
  channel: AuxiliaryTranscriptChannel;
  version: ShallowRef<number>;
}

interface AuxiliaryTranscriptOptions {
  api: PythinkerWebApi;
  connectEventsIfNeeded(): void;
  getEventConnection(): PythinkerEventConnection | null;
}

function entryKey(sessionId: string, agentId: string): string {
  return `${sessionId}\0${agentId}`;
}

export function createAuxiliaryTranscripts(options: AuxiliaryTranscriptOptions) {
  const entries = new Map<string, AuxiliaryTranscriptEntry>();
  const activeBySession = new Map<string, string>();
  const subscribedBySession = new Map<string, string>();

  function notify(entry: AuxiliaryTranscriptEntry): void {
    entry.version.value += 1;
  }

  function subscribe(sessionId: string, agentId: string, sinceSeq?: number): void {
    const connection = options.getEventConnection();
    if (connection === null) return;
    connection.subscribeTranscript(sessionId, agentId, sinceSeq);
    subscribedBySession.set(sessionId, agentId);
  }

  function getOrCreate(sessionId: string, agentId: string): AuxiliaryTranscriptEntry {
    const key = entryKey(sessionId, agentId);
    const existing = entries.get(key);
    if (existing !== undefined) return existing;
    let entry: AuxiliaryTranscriptEntry;
    const channel = new TranscriptChannel(
      sessionId,
      agentId,
      (input) => options.api.getSessionTranscript(sessionId, { ...input, agentId }),
      () => notify(entry),
      () => void resume(entry),
    );
    entry = { channel, version: shallowRef(0) };
    entries.set(key, entry);
    return entry;
  }

  async function resume(entry: AuxiliaryTranscriptEntry): Promise<void> {
    try {
      await entry.channel.refresh();
      if (
        activeBySession.get(entry.channel.sessionId) === entry.channel.agentId
      ) {
        subscribe(entry.channel.sessionId, entry.channel.agentId, entry.channel.seq);
      }
    } catch {
      if (
        activeBySession.get(entry.channel.sessionId) === entry.channel.agentId
      ) {
        subscribe(entry.channel.sessionId, entry.channel.agentId);
      }
    }
  }

  function activate(sessionId: string, agentId: string): AuxiliaryTranscriptEntry {
    options.connectEventsIfNeeded();
    activeBySession.set(sessionId, agentId);
    const entry = getOrCreate(sessionId, agentId);
    if (entry.channel.snapshot.items.length > 0 || entry.channel.seq !== undefined) {
      subscribe(sessionId, agentId, entry.channel.seq);
    } else {
      void resume(entry);
    }
    return entry;
  }

  function deactivate(sessionId: string, agentId: string): void {
    if (activeBySession.get(sessionId) !== agentId) return;
    activeBySession.delete(sessionId);
    const subscribed = subscribedBySession.get(sessionId);
    if (subscribed !== undefined) {
      options.getEventConnection()?.unsubscribeTranscript(sessionId, [subscribed]);
      subscribedBySession.delete(sessionId);
    }
  }

  return {
    getEntry(sessionId: string, agentId: string) {
      return entries.get(entryKey(sessionId, agentId));
    },
    activate,
    deactivate,
    receiveReset(
      sessionId: string,
      agentId: string,
      snapshot: AgentTranscriptSnapshot,
      seq?: number,
    ) {
      if (activeBySession.get(sessionId) !== agentId) return;
      const entry = getOrCreate(sessionId, agentId);
      // A reset never carries history: over a loaded transcript it must not
      // wipe the items, so re-read the page and resume from its seq instead.
      if (snapshot.items.length === 0 && entry.channel.snapshot.items.length > 0) {
        void resume(entry);
        return;
      }
      (entry.channel as TranscriptChannel).receiveReset(snapshot, seq);
    },
    applyOps(
      sessionId: string,
      agentId: string,
      ops: TranscriptOperation[],
      seq?: number,
    ) {
      if (activeBySession.get(sessionId) !== agentId) return true;
      return (getOrCreate(sessionId, agentId).channel as TranscriptChannel).applyOps(ops, seq);
    },
    forgetSession(sessionId: string) {
      const agentId = activeBySession.get(sessionId);
      if (agentId !== undefined) deactivate(sessionId, agentId);
      for (const key of entries.keys()) {
        if (key.startsWith(`${sessionId}\0`)) entries.delete(key);
      }
    },
  };
}

export type AuxiliaryTranscripts = ReturnType<typeof createAuxiliaryTranscripts>;
