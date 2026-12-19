import type { PythinkerHarness } from "@pymodel/pythinker-code-sdk";
import { OAuthAccessDeniedError } from "@pymodel/pythinker-code-oauth";

import { Methods } from "../../shared/bridge";
import type { LoginResult } from "../../shared/legacy-sdk";
import type { LoginStatus } from "../../shared/types";
import { updateLoginContext } from "../utils/context";
import type { Handler } from "./types";

export const authHandlers: Record<string, Handler<any, any>> = {
  [Methods.CheckLoginStatus]: async (_, ctx): Promise<LoginStatus> => {
    return { loggedIn: await updateLoginContext(ctx.harness) };
  },

  [Methods.Login]: async (_, ctx): Promise<LoginResult> => {
    try {
      await ctx.harness.auth.login();
      await updateLoginContext(ctx.harness);
      return { success: true };
    } catch (error) {
      ctx.logError("Pythinker login failed", error);
      await updateLoginContext(ctx.harness).catch((statusError: unknown) => {
        ctx.logError("Unable to refresh login status after a failed login", statusError);
      });
      const message = error instanceof Error ? error.message : String(error);
      return {
        success: false,
        error: error instanceof OAuthAccessDeniedError ? `Login cancelled: ${message}` : message,
      };
    }
  },

  [Methods.Logout]: async (_, ctx) => performLogout(ctx.harness, ctx.logError),
};

export async function performLogout(
  harness: PythinkerHarness,
  logError: (message: string, error?: unknown) => void,
): Promise<LoginResult> {
  try {
    await harness.auth.logout();
    if (await updateLoginContext(harness)) {
      return {
        success: false,
        error: "An OAuth provider is still signed in. Open Model Providers from the conversation menu.",
      };
    }
    return { success: true };
  } catch (error) {
    logError("Pythinker logout failed", error);
    try {
      await updateLoginContext(harness);
    } catch (statusError) {
      logError("Unable to refresh login status after a failed logout", statusError);
    }
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}
