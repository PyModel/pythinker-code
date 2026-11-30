// apps/pythinker-web/src/lib/mainTranscriptToTurns.ts
// The main conversation's transcript -> ChatTurn pipeline. Builds on the same
// turn-to-messages step as the subagent panel, plus what only the main flow
// renders: origin-keyed turns (cron, skill, system trigger), the compaction
// divider, cron firings, and pending approval cards from interactions.

import type { AgentTranscriptSnapshot, TranscriptInteraction, TranscriptItem, TranscriptTurn } from '@pymodel/transcript';
import { toAppQuestionRequest } from '../api/daemon/mappers';
import type { WireQuestionRequest } from '../api/daemon/wire';
import {
  COMPACTION_MARKER_METADATA_KEY,
  type AppApprovalRequest,
  type AppMessage,
  type AppQuestionRequest,
  type AppTask,
  type CompactionMarkerMetadata,
} from '../api/types';
import { extractCronPrompt, messagesToTurns } from '../composables/messagesToTurns';
import type { ChatTurn } from '../types';
import { earliestDate, transcriptTurnActive, transcriptTurnToMessages, turnOriginPayload } from './transcriptToTurns';

export interface MainTranscriptTurnDeps {
  sessionId: string;
  getFileUrl: (fileId: string) => string;
  findTask?: (taskId: string) => AppTask | undefined;
  planReviewByToolCallId?: Record<string, { plan: string; path?: string }>;
  /** Start stamp for the session's first turn when it has none of its own. */
  agentCreatedAt?: string;
}

export function mainTranscriptToTurns(snapshot: AgentTranscriptSnapshot, deps: MainTranscriptTurnDeps): ChatTurn[] {
  const approvals: AppApprovalRequest[] = [];
  for (const interaction of snapshot.interactions) {
    const approval = interactionToApproval(interaction, deps.sessionId);
    if (approval !== undefined) approvals.push(approval);
  }

  return messagesToTurns(
    mainTranscriptToMessages(snapshot, deps),
    approvals,
    (fileId) => deps.getFileUrl(fileId),
    transcriptTurnActive(snapshot),
    deps.planReviewByToolCallId,
  ).map(clearMissingTimestamps);
}

/** The main conversation as chat messages, the same list the turns view is built from. */
export function mainTranscriptToMessages(
  snapshot: AgentTranscriptSnapshot,
  deps: MainTranscriptTurnDeps,
): AppMessage[] {
  const attachments = new Map(snapshot.attachments.map((attachment) => [attachment.attachmentId, attachment]));
  const firstTurnId = snapshot.items.find((item) => item.kind === 'turn')?.turnId;
  const cronOriginOf = (candidate: TranscriptItem) =>
    candidate.kind === 'turn' ? (turnOriginPayload(candidate) as { kind?: unknown; jobId?: unknown } | undefined) : undefined;
  // cron.fired markers pair one-to-one, in order, with the turn their firing
  // started: back-to-back firings of one job arrive as marker A, marker B,
  // turn A, turn B. Index the cron turns once; each marker then matches against
  // that index instead of copying the remaining snapshot.
  const consumedCronTurnIds = new Set<string>();
  const cronTurns: Array<{ index: number; turn: TranscriptTurn; jobId?: unknown }> = [];
  const cronTurnsByJob = new Map<string, typeof cronTurns>();
  snapshot.items.forEach((item, index) => {
    if (item.kind !== 'turn') return;
    const origin = cronOriginOf(item);
    if (origin?.kind !== 'cron_job') return;
    const candidate = { index, turn: item, jobId: origin.jobId };
    cronTurns.push(candidate);
    if (typeof origin.jobId === 'string' || typeof origin.jobId === 'number') {
      const key = String(origin.jobId);
      const list = cronTurnsByJob.get(key) ?? [];
      list.push(candidate);
      cronTurnsByJob.set(key, list);
    }
  });

  return snapshot.items.flatMap((item, itemIndex): AppMessage[] => {
    if (item.kind === 'turn') {
      const hasStart = item.startedAt !== undefined || item.steps.some((step) => step.startedAt !== undefined);
      const fallbackStartedAt =
        item.turnId === firstTurnId && !hasStart && snapshot.hasMoreOlder !== true ? deps.agentCreatedAt : undefined;
      return turnMessagesForMain(item, attachments, fallbackStartedAt, deps);
    }
    if (item.kind === 'marker' && item.marker === 'compaction') {
      const message = compactionDividerMessage(
        item.payload,
        item.at,
        deps.sessionId,
        item.markerId,
        compactionTriggerBefore(snapshot.items, itemIndex),
      );
      return message === undefined ? [] : [message];
    }
    if (item.kind === 'marker' && item.marker === 'cron.fired') {
      const fired = item.payload as { origin?: { jobId?: unknown }; prompt?: unknown } | undefined;
      const jobId = fired?.origin?.jobId;
      const prompt = typeof fired?.prompt === 'string' ? fired.prompt : undefined;
      const candidates =
        jobId === undefined
          ? cronTurns
          : typeof jobId === 'string' || typeof jobId === 'number'
            ? cronTurnsByJob.get(String(jobId)) ?? []
            : cronTurns.filter((candidate) => candidate.jobId === jobId);
      const mate = candidates.find(
        (candidate) =>
          candidate.index > itemIndex &&
          !consumedCronTurnIds.has(candidate.turn.turnId) &&
          (prompt === undefined || extractCronPrompt(candidate.turn.prompt ?? '') === prompt),
      );
      if (mate !== undefined) {
        consumedCronTurnIds.add(mate.turn.turnId);
        return [];
      }
      const message = cronFiredMessage(item.payload, item.at, deps.sessionId, item.markerId);
      return message === undefined ? [] : [message];
    }
    return [];
  });
}

function turnMessagesForMain(
  turn: TranscriptTurn,
  attachments: Map<string, AgentTranscriptSnapshot['attachments'][number]>,
  fallbackStartedAt: string | undefined,
  deps: MainTranscriptTurnDeps,
): AppMessage[] {
  const origin = turnOriginPayload(turn);
  const originKind = (origin as { kind?: unknown } | undefined)?.kind;
  // A system-triggered turn has no prompt; the origin rides on a hidden user
  // message so the skill and injection handling downstream still sees it.
  const hidden: AppMessage[] =
    turn.prompt === undefined && originKind === 'system_trigger'
      ? [
          {
            id: `${turn.turnId}:origin`,
            sessionId: deps.sessionId,
            role: 'user',
            content: [],
            createdAt: earliestDate([turn.startedAt, ...turn.steps.map((step) => step.startedAt), fallbackStartedAt]),
            promptId: turn.turnId,
            metadata: { origin },
          },
        ]
      : [];
  return [
    ...hidden,
    ...transcriptTurnToMessages(turn, attachments, {
      sessionId: deps.sessionId,
      getFileUrl: deps.getFileUrl,
      findTask: deps.findTask,
      startedAt: fallbackStartedAt,
    }),
  ];
}

/** The compaction divider's source message; the trigger comes from the
 *  nearest preceding `started` marker of the same run. */
function compactionDividerMessage(
  payload: unknown,
  at: string | undefined,
  sessionId: string,
  markerId: string,
  trigger: 'manual' | 'auto',
): AppMessage | undefined {
  const p = payload as
    | { phase?: unknown; result?: { summary?: unknown; tokensBefore?: unknown; tokensAfter?: unknown } }
    | undefined;
  if (p?.phase !== 'completed') return undefined;
  const result = p.result ?? {};
  const marker: CompactionMarkerMetadata = {
    trigger,
    tokensBefore: typeof result.tokensBefore === 'number' ? result.tokensBefore : undefined,
    tokensAfter: typeof result.tokensAfter === 'number' ? result.tokensAfter : undefined,
  };
  return {
    id: markerId,
    sessionId,
    role: 'assistant',
    content: typeof result.summary === 'string' ? [{ type: 'text', text: result.summary }] : [],
    createdAt: at ?? '',
    metadata: { origin: { kind: 'compaction_summary' }, [COMPACTION_MARKER_METADATA_KEY]: marker },
  };
}

/** A cron firing whose turn is not in the window renders as the cron card. */
function cronFiredMessage(payload: unknown, at: string | undefined, sessionId: string, markerId: string): AppMessage | undefined {
  const p = payload as { origin?: unknown; prompt?: unknown } | undefined;
  const origin = p?.origin as { kind?: unknown } | undefined;
  if (origin?.kind !== 'cron_job' || typeof p?.prompt !== 'string') return undefined;
  return {
    id: markerId,
    sessionId,
    role: 'user',
    content: [{ type: 'text', text: p.prompt }],
    createdAt: at ?? '',
    metadata: { origin },
  };
}

function compactionTriggerBefore(items: AgentTranscriptSnapshot['items'], beforeIndex: number): 'manual' | 'auto' {
  for (let i = beforeIndex - 1; i >= 0; i--) {
    const item = items[i];
    if (item?.kind !== 'marker' || item.marker !== 'compaction') continue;
    const p = item.payload as { phase?: unknown; trigger?: unknown } | undefined;
    if (p?.phase === 'started') return p.trigger === 'manual' ? 'manual' : 'auto';
  }
  return 'auto';
}

/** A pending approval interaction as an approval card; a resolved one is
 *  already shown by its tool's outcome. */
export function interactionToApproval(interaction: TranscriptInteraction, sessionId: string): AppApprovalRequest | undefined {
  if (interaction.interactionKind !== 'approval' || interaction.state !== 'pending') return undefined;
  const request = (interaction.request ?? {}) as Record<string, unknown>;
  if (typeof request['toolName'] !== 'string' || typeof request['action'] !== 'string') return undefined;
  const toolCallId =
    interaction.toolCallId ?? (typeof request['toolCallId'] === 'string' ? request['toolCallId'] : undefined);
  if (toolCallId === undefined) return undefined;
  return {
    approvalId: interaction.interactionId,
    sessionId,
    turnId: typeof request['turnId'] === 'number' ? request['turnId'] : undefined,
    toolCallId,
    toolName: request['toolName'],
    action: request['action'],
    display: request['display'],
    expiresAt: '',
    createdAt: '',
  };
}

/** A pending question interaction as a question card. The server sends the
 *  request in the wire question shape. */
export function interactionToQuestion(interaction: TranscriptInteraction, sessionId: string): AppQuestionRequest | undefined {
  if (interaction.interactionKind !== 'question' || interaction.state !== 'pending') return undefined;
  const request = interaction.request as Partial<WireQuestionRequest> | undefined;
  if (request === undefined || !Array.isArray(request.questions)) return undefined;
  const question = toAppQuestionRequest({
    ...(request as WireQuestionRequest),
    question_id: interaction.interactionId,
    session_id: sessionId,
  });
  return { ...question, toolCallId: question.toolCallId ?? interaction.toolCallId };
}

function clearMissingTimestamps(turn: ChatTurn): ChatTurn {
  if (turn.createdAt !== '') return turn;
  const next = { ...turn };
  delete next.createdAt;
  return next;
}
