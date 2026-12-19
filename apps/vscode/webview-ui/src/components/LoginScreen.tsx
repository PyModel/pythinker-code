import { useState } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { bridge } from "@/services";
import { useSettingsStore } from "@/stores";
import { PythinkerMascot } from "./PythinkerMascot";

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onSkip: () => void;
}

export function LoginScreen({ onLoginSuccess, onSkip }: LoginScreenProps) {
  const setProvidersModalOpen = useSettingsStore((state) => state.setProvidersModalOpen);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setPending(true);
    setError(null);
    try {
      const result = await bridge.login();
      if (result.success) {
        onLoginSuccess();
      } else {
        setError(result.error ?? "Sign-in failed. Check the logs for details.");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="h-full flex items-center justify-center p-6">
      <div className="max-w-sm w-full text-center space-y-6">
        <PythinkerMascot className="h-12 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-lg font-semibold">Welcome to Pythinker Code</h1>
          <p className="text-xs leading-5 text-muted-foreground">Configure a model provider to start a conversation.</p>
        </div>

        {error && (
          <div role="alert" className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2 text-left">
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          <Button type="button" onClick={() => setProvidersModalOpen(true)} className="w-full">
            Configure Model Providers
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void handleLogin();
            }}
            disabled={pending}
            className="w-full"
          >
            {pending ? "Signing in…" : "Sign in"}
          </Button>
          <Button type="button" variant="ghost" onClick={onSkip} className="w-full relative">
            Skip
            <IconArrowRight className="size-4 text-muted-foreground absolute right-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
