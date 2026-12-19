import { useState, useEffect, useCallback } from "react";
import { bridge, Events } from "@/services";
import { useSettingsStore } from "@/stores";
import type { ExtensionConfig } from "shared/types";

export type AppStatus = "loading" | "no-workspace" | "runtime-error" | "not-logged-in" | "no-models" | "ready";

export type ConfigErrorStatus = "loading" | "no-workspace" | "runtime-error" | "no-models";

export type AppViewResolution =
  | { readonly view: "login" }
  | {
      readonly view: "status";
      readonly status: ConfigErrorStatus;
      /** True when the status screen must offer a path to the sign-in screen. */
      readonly canGoToLogin: boolean;
    }
  | { readonly view: "main" };

/**
 * Pure status router for init. A configured model is what makes the extension
 * usable, so it decides `ready` on its own: `loggedIn` covers a Pythinker
 * account or a provider OAuth token, and a provider authenticated by a plain
 * API key in `config.toml` has neither. Gating on it walled off every
 * API-key-only user behind a sign-in screen they could not satisfy and had to
 * dismiss on each reload, because the skip is component state.
 */
export function resolveInitStatus(input: {
  readonly modelsCount: number;
  readonly loggedIn: boolean;
}): AppStatus {
  if (input.modelsCount > 0) return "ready";
  return input.loggedIn ? "no-models" : "not-logged-in";
}

/**
 * Pure view router for App. The `no-models` status (an OAuth token
 * exists but config.toml has no models — e.g. a first login whose model
 * provisioning failed after the device flow already persisted the token)
 * must always keep a path back to the sign-in screen: Reload alone cannot
 * change the on-disk state, so without it the user is stranded and the
 * login UI becomes unreachable.
 */
export function resolveAppView(input: {
  readonly status: AppStatus;
  readonly modelsCount: number;
  readonly skippedLogin: boolean;
  readonly showLogin: boolean;
}): AppViewResolution {
  const { status, modelsCount, skippedLogin, showLogin } = input;
  if (showLogin || (status === "not-logged-in" && !skippedLogin)) {
    return { view: "login" };
  }
  if (skippedLogin && modelsCount === 0) {
    return { view: "status", status: "no-models", canGoToLogin: true };
  }
  if (status !== "ready" && status !== "not-logged-in") {
    return { view: "status", status, canGoToLogin: status === "no-models" };
  }
  return { view: "main" };
}

export interface AppInitState {
  status: AppStatus;
  errorMessage: string | null;
  modelsCount: number;
  refresh: () => void;
}

export function useAppInit(): AppInitState {
  const [state, setState] = useState<Omit<AppInitState, "refresh">>({
    status: "loading",
    errorMessage: null,
    modelsCount: 0,
  });
  const [initKey, setInitKey] = useState(0);
  const { initModels, setExtensionConfig, setWireSlashCommands, setIsLoggedIn, setWorkspaceRoot } = useSettingsStore();

  const refresh = useCallback(() => {
    setState({ status: "loading", errorMessage: null, modelsCount: 0 });
    setInitKey((k) => k + 1);
  }, []);

  useEffect(() => {
    return bridge.on<{ config: ExtensionConfig; changedKeys: string[] }>(Events.ExtensionConfigChanged, ({ config }) => {
      setExtensionConfig(config);
    });
  }, [setExtensionConfig, refresh]);

  useEffect(() => {
    let revision = 0;

    async function init() {
      const currentRevision = ++revision;
      try {
        const workspace = await bridge.checkWorkspace();
        if (revision !== currentRevision) {
          return;
        }

        if (!workspace.hasWorkspace) {
          setState({ status: "no-workspace", errorMessage: null, modelsCount: 0 });
          return;
        }

        setWorkspaceRoot(workspace.workspaceRoot ?? workspace.path ?? null);

        const [extensionConfig, slashCommands] = await Promise.all([
          bridge.getExtensionConfig(),
          bridge.getSlashCommands(),
        ]);
        if (revision !== currentRevision) {
          return;
        }

        setExtensionConfig(extensionConfig);
        setWireSlashCommands(slashCommands);

        const [loginStatus, modelsConfig] = await Promise.all([bridge.checkLoginStatus(), bridge.getModels()]);
        if (revision !== currentRevision) {
          return;
        }

        setIsLoggedIn(loginStatus.loggedIn);
        initModels(modelsConfig.models, modelsConfig.defaultModel, modelsConfig.defaultThinking, modelsConfig.defaultThinkingEffort);

        const modelsCount = modelsConfig.models?.length ?? 0;

        setState({
          status: resolveInitStatus({ modelsCount, loggedIn: loginStatus.loggedIn }),
          errorMessage: null,
          modelsCount,
        });
      } catch (error) {
        if (revision === currentRevision) {
          setState({
            status: "runtime-error",
            errorMessage: error instanceof Error ? error.message : "Failed to initialize",
            modelsCount: 0,
          });
        }
      }
    }

    const unsubscribeProviders = bridge.on(Events.ProvidersChanged, () => {
      void init();
    });
    void init();
    return () => {
      revision += 1;
      unsubscribeProviders();
    };
  }, [initKey, initModels, setExtensionConfig, setWireSlashCommands, setIsLoggedIn, setWorkspaceRoot]);

  return { ...state, refresh };
}
