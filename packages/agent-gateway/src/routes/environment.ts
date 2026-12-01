import {
  Error2,
  ErrorCodes,
  IAgentEnvironmentBindingService,
  IAgentLifecycleService,
  MAIN_AGENT_ID,
  IEnvironmentDeclarationService,
  ISessionContext,
  ISessionWorkdir,
  IEnvironmentService,
  LOCAL_ENVIRONMENT_ID,
  environmentEntryInfo,
  resumeSessionById,
  isError2,
  type RemoteEnvironmentEntry,
  type EnvironmentBinding,
  type EnvironmentGenerationSnapshot,
  type Scope,
} from '@pymodel/agent-core-v2';

import { errEnvelope, okEnvelope } from '../envelope';
import { sendEnvironmentError } from '../lib/environmentErrors';
import { defineRoute } from '../middleware/defineRoute';
import { ErrorCode } from '../protocol/error-codes';
import {
  environmentBindingResponseSchema,
  sessionEnvironmentParamsSchema,
  sessionEnvironmentsResponseSchema,
  type EnvironmentBindingResponse,
  type SessionEnvironmentEntry,
  type SessionEnvironmentsResponse,
} from '../protocol/rest-environment';

interface EnvironmentRouteHost {
  get(
    path: string,
    options: { schema?: Record<string, unknown> },
    handler: (
      req: { id: string; params: unknown },
      reply: { send(payload: unknown): void },
    ) => Promise<void> | void,
  ): unknown;
}

export function registerEnvironmentRoutes(app: EnvironmentRouteHost, core: Scope): void {
  const getRoute = defineRoute(
    {
      method: 'GET',
      path: '/sessions/{session_id}/environment',
      params: sessionEnvironmentParamsSchema,
      success: { data: environmentBindingResponseSchema },
      errors: { [ErrorCode.SESSION_NOT_FOUND]: {} },
      description: 'Get the main agent environment binding',
      tags: ['sessions'],
    },
    async (req, reply) => {
      try {
        const session = await resolveSession(core, req.params.session_id);
        const context = session.accessor.get(ISessionContext);
        const main = session.accessor.get(IAgentLifecycleService).handleOf(MAIN_AGENT_ID);
        let binding: EnvironmentBinding;
        if (main !== undefined) {
          binding = main.accessor.get(IAgentEnvironmentBindingService).current;
        } else {
          const workdir = session.accessor.get(ISessionWorkdir);
          binding = { environmentId: workdir.environmentId, cwd: workdir.cwd };
        }
        reply.send(okEnvelope(toResponse(binding, context.workspaceId), req.id));
      } catch (error) {
        sendEnvironmentRouteError(reply, req.id, error);
      }
    },
  );
  app.get(getRoute.path, getRoute.options, getRoute.handler as Parameters<EnvironmentRouteHost['get']>[2]);

  const listRoute = defineRoute(
    {
      method: 'GET',
      path: '/sessions/{session_id}/environments',
      params: sessionEnvironmentParamsSchema,
      success: { data: sessionEnvironmentsResponseSchema },
      errors: {
        [ErrorCode.SESSION_NOT_FOUND]: {},
        [ErrorCode.WORKSPACE_NOT_FOUND]: {},
      },
      description: 'List the environments available to the session',
      tags: ['sessions'],
    },
    async (req, reply) => {
      try {
        const session = await resolveSession(core, req.params.session_id);
        const binding = session.accessor.get(ISessionWorkdir);
        const declarations = await resolveDeclarations(core);
        const visible = new Set<string>([LOCAL_ENVIRONMENT_ID, binding.environmentId, ...declarations.keys()]);
        const payload: SessionEnvironmentsResponse = {
          environments: core.accessor
            .get(IEnvironmentService)
            .snapshot()
            .environments.filter((environment) => visible.has(environment.environmentId))
            .map((environment) => toEntry(environment, declarations.get(environment.environmentId))),
        };
        reply.send(okEnvelope(payload, req.id));
      } catch (error) {
        sendEnvironmentRouteError(reply, req.id, error);
      }
    },
  );
  app.get(listRoute.path, listRoute.options, listRoute.handler as Parameters<EnvironmentRouteHost['get']>[2]);
}

async function resolveSession(core: Scope, sessionId: string) {
  const session = await resumeSessionById(core.accessor, sessionId);
  if (session === undefined) {
    throw new Error2(ErrorCodes.SESSION_NOT_FOUND, `session ${sessionId} does not exist`);
  }
  return session;
}

async function resolveDeclarations(core: Scope): Promise<ReadonlyMap<string, RemoteEnvironmentEntry>> {
  const declarations = await core.accessor.get(IEnvironmentDeclarationService).declarations();
  return new Map((declarations?.entries ?? []).map((declaration) => [declaration.id, declaration.entry]));
}

function toEntry(environment: EnvironmentGenerationSnapshot, entry: RemoteEnvironmentEntry | undefined): SessionEnvironmentEntry {
  const info = environmentEntryInfo(environment, entry);
  return {
    environment_id: info.environmentId,
    type: info.type,
    status: info.status,
    connect_error: info.connectError,
  };
}

function toResponse(binding: EnvironmentBinding, workspaceId: string): EnvironmentBindingResponse {
  return { workspace_id: workspaceId, environment_id: binding.environmentId, cwd: binding.cwd };
}

function sendEnvironmentRouteError(
  reply: { send(payload: unknown): void },
  requestId: string,
  error: unknown,
): void {
  if (sendEnvironmentError(reply, requestId, error)) return;
  if (isError2(error)) {
    switch (error.code) {
      case ErrorCodes.SESSION_NOT_FOUND:
        reply.send(errEnvelope(ErrorCode.SESSION_NOT_FOUND, error.message, requestId));
        return;
      case ErrorCodes.WORKSPACE_NOT_FOUND:
        reply.send(errEnvelope(ErrorCode.WORKSPACE_NOT_FOUND, error.message, requestId));
        return;
      case ErrorCodes.CONFIG_INVALID:
        reply.send(errEnvelope(ErrorCode.VALIDATION_FAILED, error.message, requestId));
        return;
    }
  }
  throw error;
}
