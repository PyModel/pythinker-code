// apps/pythinker-web/src/lib/mainTranscriptEdges.ts
// Turn and prompt edges of the main agent's transcript, found by comparing two
// observations. The first observation (the REST baseline) is history and
// yields no edges; older pages loaded later have lower ordinals and stay quiet.

import type { AgentTranscriptSnapshot, TranscriptPrompt, TranscriptTurn } from '@pymodel/transcript';

type TurnState = TranscriptTurn['state'];
type PromptStatus = TranscriptPrompt['status'];

export interface MainTranscriptEdgeState {
  turnStates: Map<string, TurnState>;
  maxOrdinal: number;
  promptStatuses: Map<string, PromptStatus>;
}

export type MainTranscriptEdge =
  | { kind: 'turnStarted'; turnId: string }
  | { kind: 'turnEnded'; turnId: string; state: 'completed' | 'failed' | 'cancelled' }
  | { kind: 'promptSettled'; promptId: string; status: 'failed' | 'aborted' | 'blocked' };

function isActive(state: TurnState | undefined): boolean {
  return state === 'running' || state === 'queued';
}

function isTerminal(state: TurnState): state is 'completed' | 'failed' | 'cancelled' {
  return state === 'completed' || state === 'failed' || state === 'cancelled';
}

function isSettledWithoutTurn(status: PromptStatus): status is 'failed' | 'aborted' | 'blocked' {
  return status === 'failed' || status === 'aborted' || status === 'blocked';
}

export function observeMainTranscript(
  prev: MainTranscriptEdgeState | undefined,
  snapshot: AgentTranscriptSnapshot,
): { state: MainTranscriptEdgeState; edges: MainTranscriptEdge[] } {
  const state: MainTranscriptEdgeState = {
    turnStates: new Map(),
    maxOrdinal: prev?.maxOrdinal ?? Number.NEGATIVE_INFINITY,
    promptStatuses: new Map(),
  };
  const edges: MainTranscriptEdge[] = [];
  const triggeredPrompts = new Set<string>();

  for (const item of snapshot.items) {
    if (item.kind !== 'turn') continue;
    state.turnStates.set(item.turnId, item.state);
    if (item.triggerPromptId !== undefined) triggeredPrompts.add(item.triggerPromptId);
    if (prev === undefined) {
      state.maxOrdinal = Math.max(state.maxOrdinal, item.ordinal);
      continue;
    }
    const known = prev.turnStates.get(item.turnId);
    const isNew = known === undefined && item.ordinal > prev.maxOrdinal;
    if (isNew) edges.push({ kind: 'turnStarted', turnId: item.turnId });
    if (isTerminal(item.state) && (isNew || isActive(known))) {
      edges.push({ kind: 'turnEnded', turnId: item.turnId, state: item.state });
    }
    state.maxOrdinal = Math.max(state.maxOrdinal, item.ordinal);
  }

  for (const prompt of snapshot.prompts) {
    state.promptStatuses.set(prompt.promptId, prompt.status);
    if (prev === undefined || triggeredPrompts.has(prompt.promptId)) continue;
    if (isSettledWithoutTurn(prompt.status) && prev.promptStatuses.get(prompt.promptId) !== prompt.status) {
      edges.push({ kind: 'promptSettled', promptId: prompt.promptId, status: prompt.status });
    }
  }
  return { state, edges };
}

/** Prompt ids the transcript already shows: a turn they started, a steer that
 *  delivered them, or a prompt that finished. A queued prompt is not shown. */
export function echoedPromptIds(snapshot: AgentTranscriptSnapshot): Set<string> {
  const ids = new Set<string>();
  for (const item of snapshot.items) {
    if (item.kind !== 'turn') continue;
    if (item.triggerPromptId !== undefined) ids.add(item.triggerPromptId);
    for (const step of item.steps) {
      for (const frame of step.frames) {
        if (frame.kind === 'text') for (const id of frame.promptIds ?? []) ids.add(id);
      }
    }
  }
  for (const prompt of snapshot.prompts) {
    if (prompt.status !== 'queued' && prompt.status !== 'running') ids.add(prompt.promptId);
  }
  return ids;
}
