import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { Header } from "@/components/Header";
import { SessionList } from "@/components/SessionList";
import { bridge, Events } from "@/services";
import { DEFAULT_EXTENSION_CONFIG, useSettingsStore } from "@/stores";

afterEach(() => vi.restoreAllMocks());

describe("webview navigation", () => {
  it("opens native extension settings from the header", () => {
    const openSettings = vi.spyOn(bridge, "openSettings").mockResolvedValue({ ok: true });

    render(<Header />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    expect(openSettings).toHaveBeenCalledOnce();
  });

  it("lists conversation history from the session bridge", async () => {
    const getAllSessions = vi.spyOn(bridge, "getAllSessions").mockResolvedValue([
      { id: "test-session", updatedAt: Date.now(), workDir: "/test", brief: "Earlier conversation" },
    ]);
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <SessionList onClose={vi.fn()} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Earlier conversation")).toBeTruthy();
    expect(getAllSessions).toHaveBeenCalledOnce();
  });

  it("opens provider setup with no models and refreshes the picker when providers change", async () => {
    vi.spyOn(bridge, "checkWorkspace").mockResolvedValue({ hasWorkspace: true, path: "/test" });
    vi.spyOn(bridge, "getExtensionConfig").mockResolvedValue(DEFAULT_EXTENSION_CONFIG);
    vi.spyOn(bridge, "getSlashCommands").mockResolvedValue([]);
    vi.spyOn(bridge, "checkLoginStatus").mockResolvedValue({ loggedIn: false });
    vi.spyOn(bridge, "getProviders").mockResolvedValue({ providers: [], defaultModel: null });
    vi.spyOn(bridge, "getInputHistory").mockResolvedValue([]);
    vi.spyOn(bridge, "checkFileExists").mockResolvedValue(false);
    vi.spyOn(bridge, "getSessions").mockResolvedValue([]);
    const getModels = vi.spyOn(bridge, "getModels").mockResolvedValue({
      models: [],
      defaultModel: null,
      defaultThinking: false,
    });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Configure Model Providers" }));
    expect(await screen.findByRole("dialog", { name: "Model Providers" })).toBeTruthy();
    expect(await screen.findByText("No providers configured yet.")).toBeTruthy();

    getModels.mockResolvedValue({
      models: [{ id: "example-model", name: "Example Model", provider: "example", capabilities: [] }],
      defaultModel: "example-model",
      defaultThinking: false,
    });
    await act(() => bridge.emit(Events.ProvidersChanged, { providers: [], defaultModel: "example-model" }));

    await waitFor(() => expect(useSettingsStore.getState().currentModel).toBe("example-model"));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText("Welcome to Pythinker Code")).toBeNull();
  });
});
