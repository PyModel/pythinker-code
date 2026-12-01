import {
  Error2,
  ErrorCodes,
  IAgentEnvironmentBindingService,
  IAgentEnvironmentService,
  IAgentSkillService,
  IBootstrapService,
  IFileService,
  ISessionContext,
  ISessionIndex,
  ISessionMediaStore,
  ISessionSkillCatalog,
  ITelemetryService,
  IWorkspaceInstanceManager,
  IWorkspaceService,
  isRemoteEnvironment,
  isUserActivatableSkillType,
  reloadOnStale,
  resumeSessionById,
  sessionMediaOriginalsDir,
  type ISessionScopeHandle,
  type Scope,
  IAgentProfileService,
} from '@pymodel/agent-core-v2';
import { join } from 'node:path';
import type { ContentPart } from '@pymodel/agent-core-v2/human/llm/message';
import { z } from 'zod';

import { errEnvelope, okEnvelope } from '../envelope';
import {
  assertPromptFileRefs,
  assertPromptPathRefs,
  contentHasPathRefs,
  contentToCoreParts,
  resolvePromptMediaFiles,
  resolvePromptSessionMediaRefs,
  environmentMediaTargets,
  type PromptMediaPreparation,
} from '../lib/promptMedia';
import { requestLog } from '../lib/requestLog';
import { defineRoute } from '../middleware/defineRoute';
import { ErrorCode } from '../protocol/error-codes';
import { ensureMainAgent as ensureMainAgentHandle } from '../transport/mainAgent';
import {
  activateSkillRequestSchema,
  activateSkillResultSchema,
  listSkillsResponseSchema,
} from '../protocol/rest-skill';
import { workspaceIdParamSchema } from '../protocol/rest-workspace';
import type { SkillDescriptor } from '../protocol/skill';
import { parseActionSuffix } from './action-suffix';
import { sendEnvironmentError } from '../lib/environmentErrors';
import {
  sendMappedError as sendSessionMappedError,
  sessionConflictErrors,
} from './sessionErrors';

interface SkillsRouteHost {
  get(
    path: string,
    options: { preHandler: unknown[]; schema?: Record<string, unknown> },
    handler: (
      req: { id: string; params: unknown },
      reply: { send(payload: unknown): unknown },
    ) => Promise<void> | void,
  ): unknown;
  post(
    path: string,
    options: { preHandler: unknown[]; schema?: Record<string, unknown> },
    handler: (
      req: { id: string; body: unknown; params: unknown },
      reply: { send(payload: unknown): unknown },
    ) => Promise<void> | void,
  ): unknown;
}

const sessionIdParamSchema = z.object({
  session_id: z.string().min(1),
});

const skillTailParamsSchema = z.object({
  session_id: z.string().min(1),
  tail: z.string().min(1),
});

type ResolvedSession =
  | { readonly handle: ISessionScopeHandle }
  | { readonly envelope: ReturnType<typeof errEnvelope> };

async function resolveActivatedSession(
  core: Scope,
  sessionId: string,
  requestId: string,
): Promise<ResolvedSession> {
  const handle = await resumeSessionById(core.accessor, sessionId);
  if (handle !== undefined) return { handle };

  const summary = await core.accessor.get(ISessionIndex).get(sessionId);
  const msg =
    summary === undefined
      ? `session ${sessionId} does not exist`
      : `session ${sessionId} is not activated, you need to activate it first`;
  return { envelope: errEnvelope(ErrorCode.SESSION_NOT_FOUND, msg, requestId) };
}

export function registerSkillsRoutes(app: SkillsRouteHost, core: Scope): void {
  const listSkillsRoute = defineRoute(
    {
      method: 'GET',
      path: '/sessions/{session_id}/skills',
      params: sessionIdParamSchema,
      success: { data: listSkillsResponseSchema },
      errors: {
        [ErrorCode.SESSION_NOT_FOUND]: {},
      },
      description: 'List the skills available to a session',
      tags: ['skills'],
      operationId: 'listSkills',
    },
    async (req, reply) => {
      const { session_id } = req.params;
      const resolved = await resolveActivatedSession(core, session_id, req.id);
      if ('envelope' in resolved) {
        reply.send(resolved.envelope);
        return;
      }
      const catalog = resolved.handle.accessor.get(ISessionSkillCatalog);
      await catalog.ready;
      const skills = catalog.catalog.listSkills().map(toProtocolSkill);
      reply.send(okEnvelope({ skills }, req.id));
    },
  );
  app.get(
    listSkillsRoute.path,
    listSkillsRoute.options,
    listSkillsRoute.handler as Parameters<SkillsRouteHost['get']>[2],
  );

  const listWorkspaceSkillsRoute = defineRoute(
    {
      method: 'GET',
      path: '/workspaces/{workspace_id}/skills',
      params: workspaceIdParamSchema,
      success: { data: listSkillsResponseSchema },
      errors: {
        [ErrorCode.WORKSPACE_NOT_FOUND]: {},
      },
      description: 'List the skills available to a workspace (no session required)',
      tags: ['skills'],
      operationId: 'listWorkspaceSkills',
    },
    async (req, reply) => {
      const { workspace_id } = req.params;
      const ws = await core.accessor.get(IWorkspaceService).get(workspace_id);
      if (ws === undefined) {
        reply.send(
          errEnvelope(
            ErrorCode.WORKSPACE_NOT_FOUND,
            `workspace ${workspace_id} does not exist`,
            req.id,
          ),
        );
        return;
      }
      const lease = await core.accessor
        .get(IWorkspaceInstanceManager)
        .acquire({ workspaceId: ws.id, root: ws.root });
      try {
        const catalog = lease.instance.program.skills;
        await catalog.ready;
        const skills = catalog.catalog.listSkills().map(toProtocolSkill);
        reply.send(okEnvelope({ skills }, req.id));
      } finally {
        lease.dispose();
      }
    },
  );
  app.get(
    listWorkspaceSkillsRoute.path,
    listWorkspaceSkillsRoute.options,
    listWorkspaceSkillsRoute.handler as Parameters<SkillsRouteHost['get']>[2],
  );

  const activateSkillRoute = defineRoute(
    {
      method: 'POST',
      path: '/sessions/{session_id}/skills/{tail}',
      body: activateSkillRequestSchema,
      params: skillTailParamsSchema,
      success: { data: activateSkillResultSchema },
      errors: {
        [ErrorCode.VALIDATION_FAILED]: {},
        [ErrorCode.SESSION_NOT_FOUND]: {},
        [ErrorCode.SKILL_NOT_FOUND]: {},
        [ErrorCode.SKILL_NOT_ACTIVATABLE]: {},
        [ErrorCode.FILE_NOT_FOUND]: {},
        [ErrorCode.ENVIRONMENT_NOT_FOUND]: {},
        [ErrorCode.ENVIRONMENT_UNAVAILABLE]: {},
        ...sessionConflictErrors,
      },
      description: 'Activate a skill in a session (REST analogue of the /<skill> slash command)',
      tags: ['skills'],
      operationId: 'activateSkill',
    },
    async (req, reply) => {
      const { session_id, tail } = req.params;
      const parsed = parseActionSuffix({
        tail,
        allowedActions: ['activate'] as const,
        resourceLabel: 'skill_name',
      });
      if (parsed.kind === 'invalid') {
        reply.send(errEnvelope(ErrorCode.VALIDATION_FAILED, parsed.reason, req.id));
        return;
      }
      if (parsed.kind === 'bare') {
        reply.send(
          errEnvelope(ErrorCode.VALIDATION_FAILED, `unsupported action: ${tail}`, req.id),
        );
        return;
      }

      const activateOnce = async (): Promise<void> => {
        const resolved = await resolveActivatedSession(core, session_id, req.id);
        if ('envelope' in resolved) {
          reply.send(resolved.envelope);
          return;
        }

        let preparedMedia: PromptMediaPreparation | undefined;
        try {
          const attachments = req.body.attachments ?? [];
          const attachmentParts: ContentPart[] = [];
          if (attachments.length > 0) {
            if (contentHasPathRefs(attachments)) {
              const mainAgent = await ensureMainAgentHandle(resolved.handle);
              if (isRemoteEnvironment(mainAgent.accessor.get(IAgentEnvironmentBindingService).current.environmentId)) {
                throw new Error2(
                  ErrorCodes.REQUEST_INVALID,
                  'file attachments by server-local path require the local environment',
                );
              }
            }
            const catalog = resolved.handle.accessor.get(ISessionSkillCatalog);
            await catalog.ready;
            const skill = catalog.catalog.getSkill(parsed.id);
            if (skill === undefined) {
              throw new Error2(ErrorCodes.SKILL_NOT_FOUND, `Skill "${parsed.id}" was not found`);
            }
            if (!isUserActivatableSkillType(skill.metadata.type)) {
              throw new Error2(
                ErrorCodes.SKILL_TYPE_UNSUPPORTED,
                `Skill "${skill.name}" cannot be activated by the user`,
              );
            }
            await assertPromptFileRefs(attachments, core.accessor.get(IFileService));
            await assertPromptPathRefs(attachments);
            const resolvedSessionMedia = await resolvePromptSessionMediaRefs(
              attachments,
              resolved.handle.accessor.get(ISessionMediaStore),
            );
            const telemetry = core.accessor.get(ITelemetryService).withContext({ session_id });
            const sessionDir = resolved.handle.accessor.get(ISessionContext).sessionDir;
            const mainAgent = await ensureMainAgentHandle(resolved.handle);
            const environmentMedia = environmentMediaTargets(
              mainAgent.accessor.get(IAgentEnvironmentBindingService).current,
              mainAgent.accessor.get(IAgentEnvironmentService),
            );
            try {
              preparedMedia = await resolvePromptMediaFiles(
                resolvedSessionMedia,
                core.accessor.get(IFileService),
                core.accessor.get(IBootstrapService).cacheDir,
                {
                  telemetry,
                  providerType: mainAgent.accessor
                    .get(IAgentProfileService)
                    .getModelProviderType(),
                  resolveOriginalsTarget: environmentMedia.resolveOriginalsTarget ?? (async () => ({
                    dir: sessionMediaOriginalsDir(sessionDir),
                  })),
                  resolveAttachmentsTarget: environmentMedia.resolveAttachmentsTarget ?? (async () => ({
                    dir: join(sessionDir, 'attachments'),
                  })),
                },
              );
            } finally {
              environmentMedia.dispose();
            }
            attachmentParts.push(...contentToCoreParts(preparedMedia.content));
          }
          const mainAgent = await ensureMainAgentHandle(resolved.handle);
          const promptAttachments =
            preparedMedia !== undefined && preparedMedia.attachments.length > 0
              ? preparedMedia.attachments
              : undefined;
          await mainAgent.accessor.get(IAgentSkillService).activate({
            name: parsed.id,
            args: req.body.args,
            clientMetadata: req.body.metadata === undefined ? undefined : [structuredClone(req.body.metadata)],
            content: attachmentParts,
            attachments: promptAttachments,
          });
          await preparedMedia?.discard();
          preparedMedia = undefined;
          requestLog(req)?.info({ session_id, skill_name: parsed.id }, 'skill activated');
          reply.send(okEnvelope({ activated: true, skill_name: parsed.id }, req.id));
        } catch (error) {
          await preparedMedia?.discardStaged();
          throw error;
        }
      };
      try {
        await reloadOnStale(core.accessor, session_id, activateOnce);
      } catch (error) {
        sendMappedError(reply, req, error);
      }
    },
  );
  app.post(
    activateSkillRoute.path,
    activateSkillRoute.options,
    activateSkillRoute.handler as Parameters<SkillsRouteHost['post']>[2],
  );
}

type SkillElement = ReturnType<ISessionSkillCatalog['catalog']['listSkills']>[number];

function toProtocolSkill(skill: SkillElement): SkillDescriptor {
  const base: SkillDescriptor = {
    name: skill.name,
    description: skill.description,
    path: skill.path,
    source: skill.source,
  };
  const type = skill.metadata.type;
  const disableModelInvocation = skill.metadata.disableModelInvocation;
  return {
    ...base,
    ...(type !== undefined ? { type } : {}),
    ...(disableModelInvocation !== undefined
      ? { disable_model_invocation: disableModelInvocation }
      : {}),
    scopes: skill.scopes === undefined ? undefined : [...skill.scopes],
  };
}

function sendMappedError(
  reply: { send(payload: unknown): unknown },
  req: { id: string },
  error: unknown,
): void {
  if (sendEnvironmentError(reply, req.id, error)) return;
  sendSessionMappedError(reply, req, error);
}
