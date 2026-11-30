// apps/pythinker-web/src/lib/mainTurnsProjector.ts
// Incremental wrapper over mainTranscriptToTurns: keeps the previous ChatTurn
// object for each list position whose rendered content is unchanged, so the
// keyed list downstream only patches turns that moved. Transcript upserts
// replace item objects, so the gate is a full-content fingerprint per slot.

import type { AgentTranscriptSnapshot } from '@pymodel/transcript';
import type { ChatTurn } from '../types';
import { mainTranscriptToTurns, type MainTranscriptTurnDeps } from './mainTranscriptToTurns';

export interface MainTurnsProjector {
  (snapshot: AgentTranscriptSnapshot, deps: MainTranscriptTurnDeps): ChatTurn[];
  reset(): void;
}

export function createMainTurnsProjector(): MainTurnsProjector {
  let prev: { turn: ChatTurn; fingerprint: string }[] = [];
  const project: MainTurnsProjector = (snapshot, deps) => {
    const out = mainTranscriptToTurns(snapshot, deps).map((turn, index) => {
      const fingerprint = JSON.stringify(turn);
      const hit = prev[index];
      const reused = hit !== undefined && hit.fingerprint === fingerprint ? hit.turn : turn;
      prev[index] = { turn: reused, fingerprint };
      return reused;
    });
    prev.length = out.length;
    return out;
  };
  project.reset = () => {
    prev = [];
  };
  return project;
}
