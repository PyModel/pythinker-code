import { afterEach, describe, expect, it, vi } from 'vitest';

import type { PythinkerConfigShape } from '../src/provider-config';
import { refreshProviderModels } from '../src/refreshProviderModels';

type FetchMock = (
  input: Parameters<typeof fetch>[0],
  init?: Parameters<typeof fetch>[1],
) => Promise<Response>;

function makeRefreshHost(initial: PythinkerConfigShape): {
  current: () => PythinkerConfigShape;
  removeProvider: ReturnType<typeof vi.fn<(providerId: string) => Promise<PythinkerConfigShape>>>;
  setConfig: ReturnType<typeof vi.fn<(patch: Partial<PythinkerConfigShape>) => Promise<PythinkerConfigShape>>>;
} {
  let persisted = structuredClone(initial);
  const removeProvider = vi.fn(async (providerId: string) => {
    const providers = { ...persisted.providers };
    delete providers[providerId];
    const models = { ...persisted.models };
    let defaultRemoved = false;
    for (const [alias, model] of Object.entries(models)) {
      if (model.provider !== providerId) continue;
      delete models[alias];
      if (persisted.defaultModel === alias) defaultRemoved = true;
    }
    persisted = { ...persisted, providers, models };
    if (defaultRemoved) persisted = { ...persisted, defaultModel: undefined };
    return structuredClone(persisted);
  });
  const setConfig = vi.fn(async (patch: Partial<PythinkerConfigShape>) => {
    persisted = { ...persisted, ...patch };
    return structuredClone(persisted);
  });
  return {
    current: () => structuredClone(persisted),
    removeProvider,
    setConfig,
  };
}

describe('refreshProviderModels', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe('when the registry drops the default model', () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const providerId = 'example_chat-completions';
    const legacyAlias = `${providerId}/legacy`;
    const nextAlias = `${providerId}/next`;

    async function refreshWithRegistryModels(models: Record<string, unknown>) {
      const host = makeRefreshHost({
        providers: {
          [providerId]: {
            type: 'openai',
            baseUrl: 'https://api.example.test/v1',
            apiKey: 'sk-test-token',
            source: { kind: 'apiJson', url: registryUrl, apiKey: 'sk-test-token' },
          },
        },
        models: {
          [legacyAlias]: {
            provider: providerId,
            model: 'legacy',
            maxContextSize: 131072,
            upgrade: { model: nextAlias, migrationMarkdown: 'Use next' },
          },
          [nextAlias]: { provider: providerId, model: 'next', maxContextSize: 131072 },
        },
        defaultModel: legacyAlias,
        thinking: { enabled: true, effort: 'low' },
      } as unknown as PythinkerConfigShape);
      vi.stubGlobal(
        'fetch',
        vi.fn<FetchMock>(async () => {
          return new Response(
            JSON.stringify({
              [providerId]: {
                id: providerId,
                name: 'Example',
                api: 'https://api.example.test/v1',
                type: 'openai',
                models,
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }),
      );
      const result = await refreshProviderModels({
        getConfig: async () => host.current(),
        removeProvider: host.removeProvider,
        setConfig: host.setConfig,
      });
      return { host, result };
    }

    it('moves the default to the upgrade target the dropped model declared, keeping thinking', async () => {
      const { host, result } = await refreshWithRegistryModels({ next: { id: 'next' } });

      expect(result.retiredDefault).toEqual({
        from: legacyAlias,
        to: nextAlias,
        fromModel: expect.objectContaining({ model: 'legacy' }),
      });
      expect(host.current().models?.[legacyAlias]).toBeUndefined();
      expect(host.current().defaultModel).toBe(nextAlias);
      expect(host.current().thinking).toEqual({ enabled: true, effort: 'low' });
    });

    it('clears the default when the declared target is gone too', async () => {
      const { host, result } = await refreshWithRegistryModels({ other: { id: 'other' } });

      expect(result.retiredDefault).toBeUndefined();
      expect(host.current().defaultModel).toBeUndefined();
      expect(host.current().thinking).toBeUndefined();
    });
  });

  it('adds custom-registry providers that appear under an existing source URL', async () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const apiKey = 'sk-test-token';
    const source = { kind: 'apiJson', url: registryUrl, apiKey };
    const host = makeRefreshHost({
      providers: {
        a: {
          type: 'openai',
          baseUrl: 'https://a.example.test/v1',
          apiKey,
          source,
        },
      },
      models: {
        'a/m1': {
          provider: 'a',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(registryUrl);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-test-token');
      return new Response(
        JSON.stringify({
          a: {
            id: 'a',
            name: 'Provider A',
            api: 'https://a.example.test/v1',
            type: 'openai',
            models: { m1: { id: 'm1' } },
          },
          b: {
            id: 'b',
            name: 'Provider B',
            api: 'https://b.example.test/v1',
            type: 'openai',
            models: { m1: { id: 'm1' } },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.unchanged).toEqual(['a']);
    expect(result.changed).toEqual([
      {
        providerId: 'b',
        providerName: 'Provider B',
        added: 1,
        removed: 0,
      },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(host.removeProvider).not.toHaveBeenCalled();
    expect(host.setConfig).toHaveBeenCalledTimes(1);
    expect(Object.keys(host.current().providers).toSorted()).toEqual(['a', 'b']);
    expect(host.current().providers['b']).toMatchObject({
      type: 'openai',
      baseUrl: 'https://b.example.test/v1',
      apiKey,
      source,
    });
    expect(host.current().models?.['b/m1']).toEqual({
      provider: 'b',
      model: 'm1',
      maxContextSize: 131072,
      capabilities: ['tool_use'],
      displayName: 'm1',
    });
  });

  it('removes custom-registry providers that disappear from an existing source URL', async () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const apiKey = 'sk-test-token';
    const source = { kind: 'apiJson', url: registryUrl, apiKey };
    const host = makeRefreshHost({
      providers: {
        a: {
          type: 'openai',
          baseUrl: 'https://a.example.test/v1',
          apiKey,
          source,
        },
        b: {
          type: 'openai',
          baseUrl: 'https://b.example.test/v1',
          apiKey,
          source,
        },
      },
      models: {
        'a/m1': {
          provider: 'a',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
        'b/m1': {
          provider: 'b',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
        'my-b': {
          provider: 'b',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'My B',
        },
      },
      defaultModel: 'my-b',
      thinking: { enabled: true },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(registryUrl);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-test-token');
      return new Response(
        JSON.stringify({
          a: {
            id: 'a',
            name: 'Provider A',
            api: 'https://a.example.test/v1',
            type: 'openai',
            models: { m1: { id: 'm1' } },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.unchanged).toEqual(['a']);
    expect(result.changed).toEqual([
      {
        providerId: 'b',
        providerName: 'b',
        added: 0,
        removed: 1,
      },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(host.removeProvider).toHaveBeenCalledWith('b');
    expect(host.setConfig).toHaveBeenCalledTimes(1);
    expect(Object.keys(host.current().providers)).toEqual(['a']);
    expect(host.current().models?.['a/m1']).toBeDefined();
    expect(host.current().models?.['b/m1']).toBeUndefined();
    expect(host.current().models?.['my-b']).toBeUndefined();
    expect(host.current().defaultModel).toBeUndefined();
    expect(host.current().thinking).toBeUndefined();
  });

  it('coalesces duplicate custom-registry source URLs without reporting config-only changes', async () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const oldSource = { kind: 'apiJson', url: registryUrl, apiKey: 'sk-old-token' };
    const newSource = { kind: 'apiJson', url: registryUrl, apiKey: 'sk-new-token' };
    const host = makeRefreshHost({
      providers: {
        a: {
          type: 'openai',
          baseUrl: 'https://a.example.test/v1',
          apiKey: 'sk-old-token',
          source: oldSource,
        },
        b: {
          type: 'openai',
          baseUrl: 'https://b.example.test/v1',
          apiKey: 'sk-new-token',
          source: newSource,
        },
      },
      models: {
        'a/m1': {
          provider: 'a',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
        'b/m1': {
          provider: 'b',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(registryUrl);
      const authorization = new Headers(init?.headers).get('authorization');
      if (authorization === 'Bearer sk-old-token') {
        return new Response(JSON.stringify({ message: 'expired token' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      expect(authorization).toBe('Bearer sk-new-token');
      return new Response(
        JSON.stringify({
          a: {
            id: 'a',
            name: 'Provider A',
            api: 'https://a.example.test/v1',
            type: 'openai',
            models: { m1: { id: 'm1' } },
          },
          b: {
            id: 'b',
            name: 'Provider B',
            api: 'https://b.example.test/v1',
            type: 'openai',
            models: { m1: { id: 'm1' }, m2: { id: 'm2' } },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.unchanged).toEqual(['a']);
    expect(result.changed).toEqual([
      {
        providerId: 'b',
        providerName: 'Provider B',
        added: 1,
        removed: 0,
      },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(host.removeProvider).toHaveBeenCalledWith('a');
    expect(host.removeProvider).toHaveBeenCalledWith('b');
    expect(host.setConfig).toHaveBeenCalledTimes(1);
    expect(host.current().providers['a']?.['source']).toEqual(newSource);
    expect(host.current().providers['b']?.['source']).toEqual(newSource);
    expect(host.current().providers['a']?.apiKey).toBe('sk-new-token');
    expect(host.current().providers['b']?.apiKey).toBe('sk-new-token');
    expect(host.current().models?.['b/m2']).toEqual({
      provider: 'b',
      model: 'm2',
      maxContextSize: 131072,
      capabilities: ['tool_use'],
      displayName: 'm2',
    });
  });

  it('ignores user-defined aliases when custom-registry metadata is unchanged', async () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const providerId = 'example_chat-completions';
    const modelId = 'reasoner-pro';
    const modelAlias = `${providerId}/${modelId}`;
    const userAlias = 'my-reasoner';
    const richCapabilities = ['tool_use', 'thinking', 'image_in'];
    const userAliasModel = {
      provider: providerId,
      model: modelId,
      maxContextSize: 262144,
      capabilities: ['tool_use'],
      displayName: 'My Reasoner',
    };
    const host = makeRefreshHost({
      providers: {
        [providerId]: {
          type: 'openai',
          baseUrl: 'https://api.example.test/v1',
          apiKey: 'sk-test-token',
          source: { kind: 'apiJson', url: registryUrl, apiKey: 'sk-test-token' },
        },
      },
      models: {
        [modelAlias]: {
          provider: providerId,
          model: modelId,
          maxContextSize: 262144,
          maxOutputSize: 262144,
          capabilities: richCapabilities,
          displayName: 'Reasoner Pro',
        },
        [userAlias]: userAliasModel,
      },
      defaultModel: userAlias,
      thinking: { enabled: false },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(registryUrl);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-test-token');
      return new Response(
        JSON.stringify({
          [providerId]: {
            id: providerId,
            name: 'Example Chat Completions',
            api: 'https://api.example.test/v1',
            type: 'openai',
            models: {
              [modelId]: {
                id: modelId,
                name: 'Reasoner Pro',
                limit: { context: 262144, output: 262144 },
                tool_call: true,
                reasoning: true,
                modalities: { input: ['text', 'image'], output: ['text'] },
              },
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toEqual([]);
    expect(result.unchanged).toEqual([providerId]);
    expect(host.removeProvider).not.toHaveBeenCalled();
    expect(host.setConfig).not.toHaveBeenCalled();
    expect(host.current().models?.[userAlias]).toEqual(userAliasModel);
    expect(host.current().defaultModel).toBe(userAlias);
    expect(host.current().thinking?.enabled).toBe(false);
  });

  it('ignores field order when custom-registry metadata is unchanged', async () => {
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const providerId = 'example_chat-completions';
    const modelId = 'reasoner-pro';
    const modelAlias = `${providerId}/${modelId}`;
    // A config written before max_output_size existed gains the field at the
    // end of the entry, after fields the registry places later.
    const host = makeRefreshHost({
      providers: {
        [providerId]: {
          source: { kind: 'apiJson', url: registryUrl, apiKey: 'sk-test-token' },
          apiKey: 'sk-test-token',
          baseUrl: 'https://api.example.test/v1',
          type: 'openai',
        },
      },
      models: {
        [modelAlias]: {
          provider: providerId,
          model: modelId,
          maxContextSize: 262144,
          capabilities: ['tool_use', 'thinking'],
          displayName: 'Reasoner Pro',
          supportEfforts: ['low', 'high'],
          maxOutputSize: 32768,
        },
      },
      defaultModel: modelAlias,
    } as unknown as ManagedPythinkerConfigShape);

    vi.stubGlobal(
      'fetch',
      vi.fn<FetchMock>(
        async () =>
          new Response(
            JSON.stringify({
              [providerId]: {
                id: providerId,
                name: 'Example Chat Completions',
                api: 'https://api.example.test/v1',
                type: 'openai',
                models: {
                  [modelId]: {
                    id: modelId,
                    name: 'Reasoner Pro',
                    limit: { context: 262144, output: 32768 },
                    tool_call: true,
                    reasoning: true,
                    support_efforts: ['low', 'high'],
                  },
                },
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          ),
      ),
    );

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toEqual([]);
    expect(result.unchanged).toEqual([providerId]);
    expect(host.removeProvider).not.toHaveBeenCalled();
    expect(host.setConfig).not.toHaveBeenCalled();
  });

  it('forces default thinking on when the refreshed default model cannot disable thinking', async () => {
    const host = makeRefreshHost({
      providers: {
        [PYTHINKER_CODE_PROVIDER_NAME]: {
          type: 'pythinker',
          apiKey: '',
          oauth: { storage: 'file', key: 'oauth/pythinker-code' },
        },
      },
      models: {
        'pythinker-code/pythinker-deep-coder': {
          provider: PYTHINKER_CODE_PROVIDER_NAME,
          model: 'pythinker-deep-coder',
          maxContextSize: 262144,
          capabilities: ['thinking', 'tool_use'],
        },
      },
      defaultModel: 'pythinker-code/pythinker-deep-coder',
      thinking: { enabled: false },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(
      async () =>
        new Response(
          JSON.stringify({
            data: [
              {
                id: 'pythinker-deep-coder',
                limit: { context: 262144 },
                reasoning: { type: 'only' },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(async () => 'oauth-access-token'),
    });

    expect(result.failed).toEqual([]);
    expect(host.current().models?.['pythinker-code/pythinker-deep-coder']?.capabilities).toEqual([
      'thinking',
      'always_thinking',
      'tool_use',
    ]);
    expect(host.current().defaultModel).toBe('pythinker-code/pythinker-deep-coder');
    expect(host.current().thinking?.enabled).toBe(true);
  });

  it('refreshes a hand-configured API-key provider pointing at the managed endpoint', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const userAliasModel = {
      provider: 'my-pythinker',
      model: 'kimi-for-coding',
      maxContextSize: 131072,
      capabilities: ['tool_use'],
      displayName: 'My Coding',
    };
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-distributed-key',
        },
      },
      models: {
        'my-pythinker/kimi-for-coding': {
          provider: 'my-pythinker',
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['tool_use'],
          displayName: 'Old Pythinker',
        },
        'my-pythinker/pythinker-old': {
          provider: 'my-pythinker',
          model: 'pythinker-old',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
        },
        'my-fav': userAliasModel,
      },
      defaultModel: 'my-pythinker/kimi-for-coding',
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(`${baseUrl}/models`);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-distributed-key');
      return new Response(
        JSON.stringify({
          data: [
            {
              id: 'kimi-for-coding',
              limit: { context: 262144 },
              reasoning: { type: 'both' },
              display_name: 'Fresh Pythinker',
            },
            { id: 'kimi-k2', limit: { context: 131072 } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toEqual([
      { providerId: 'my-pythinker', providerName: 'my-pythinker', added: 1, removed: 1 },
    ]);
    // The provider record is user-owned and must survive untouched.
    expect(host.current().providers['my-pythinker']).toEqual({
      type: 'pythinker',
      baseUrl,
      apiKey: 'sk-distributed-key',
    });
    // Upstream-owned fields merge; the dropped model disappears; the new one appears.
    expect(host.current().models?.['my-pythinker/kimi-for-coding']?.displayName).toBe('Fresh Pythinker');
    expect(host.current().models?.['my-pythinker/kimi-for-coding']?.capabilities).toEqual([
      'thinking',
      'tool_use',
    ]);
    expect(host.current().models?.['my-pythinker/kimi-k2']).toBeDefined();
    expect(host.current().models?.['my-pythinker/pythinker-old']).toBeUndefined();
    // Non-prefix user aliases and the default selection are preserved.
    expect(host.current().models?.['my-fav']).toEqual(userAliasModel);
    expect(host.current().defaultModel).toBe('my-pythinker/kimi-for-coding');
  });

  it('resolves the API key from the provider env sub-table when api_key is empty', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl,
          apiKey: '',
          env: { PYTHINKER_API_KEY: 'sk-env-key' },
        },
      },
      models: {
        'my-pythinker/kimi-for-coding': {
          provider: 'my-pythinker',
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['thinking', 'tool_use'],
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(`${baseUrl}/models`);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-env-key');
      return new Response(
        JSON.stringify({
          data: [
            { id: 'kimi-for-coding', limit: { context: 262144 }, reasoning: { type: 'both' } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.unchanged).toEqual(['my-pythinker']);
    expect(host.setConfig).not.toHaveBeenCalled();
  });

  it('matches the managed endpoint even with a trailing slash on the configured baseUrl', async () => {
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', 'https://api.managed.example.test/coding/v1');
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl: 'https://api.managed.example.test/coding/v1/',
          apiKey: 'sk-distributed-key',
        },
      },
      models: {},
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input) => {
      expect(fetchInputUrl(input)).toBe('https://api.managed.example.test/coding/v1/models');
      return new Response(
        JSON.stringify({ data: [{ id: 'kimi-for-coding', limit: { context: 262144 } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toEqual([
      { providerId: 'my-pythinker', providerName: 'my-pythinker', added: 1, removed: 0 },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not refresh API-key providers pointing at non-managed endpoints', async () => {
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', 'https://api.managed.example.test/coding/v1');
    const host = makeRefreshHost({
      providers: {
        gateway: {
          type: 'pythinker',
          baseUrl: 'https://gateway.example.test/v1',
          apiKey: 'sk-gateway-key',
        },
        'pymodel-lookalike': {
          type: 'pythinker',
          baseUrl: 'https://api.moonshot.cn/v1',
          apiKey: 'sk-platform-key',
        },
      },
      models: {},
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>();
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result).toEqual({ changed: [], unchanged: [], failed: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refreshes a hand-written managed:pythinker-code provider that uses an API key instead of OAuth', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const host = makeRefreshHost({
      providers: {
        [PYTHINKER_CODE_PROVIDER_NAME]: {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-distributed-key',
        },
      },
      models: {
        'pythinker-code/kimi-for-coding': {
          provider: PYTHINKER_CODE_PROVIDER_NAME,
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['tool_use'],
          displayName: 'Old Pythinker',
        },
      },
      defaultModel: 'pythinker-code/kimi-for-coding',
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const resolveOAuthToken = vi.fn(async () => 'oauth-access-token');
    const fetchMock = vi.fn<FetchMock>(async (input, init) => {
      expect(fetchInputUrl(input)).toBe(`${baseUrl}/models`);
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sk-distributed-key');
      return new Response(
        JSON.stringify({
          data: [
            {
              id: 'kimi-for-coding',
              limit: { context: 262144 },
              reasoning: { type: 'both' },
              display_name: 'Fresh Pythinker',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken,
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toEqual([
      {
        providerId: PYTHINKER_CODE_PROVIDER_NAME,
        providerName: PYTHINKER_CODE_PROVIDER_NAME,
        added: 0,
        removed: 0,
      },
    ]);
    // The OAuth branch must not run: no token resolution, and the provider
    // record keeps the user's API-key shape (no oauth ref, no apiKey reset).
    expect(resolveOAuthToken).not.toHaveBeenCalled();
    expect(host.current().providers[PYTHINKER_CODE_PROVIDER_NAME]).toEqual({
      type: 'pythinker',
      baseUrl,
      apiKey: 'sk-distributed-key',
    });
    expect(host.current().services).toBeUndefined();
    expect(host.current().models?.['pythinker-code/kimi-for-coding']?.displayName).toBe('Fresh Pythinker');
    expect(host.current().defaultModel).toBe('pythinker-code/kimi-for-coding');
  });

  it('reports a failed refresh and keeps config when the managed endpoint rejects the API key', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-revoked-key',
        },
      },
      models: {
        'my-pythinker/kimi-for-coding': {
          provider: 'my-pythinker',
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['tool_use'],
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(
      async () =>
        new Response(JSON.stringify({ error: { message: 'invalid key' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.changed).toEqual([]);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0]?.provider).toBe('my-pythinker');
    expect(result.failed[0]?.reason).toContain('the API key');
    expect(host.setConfig).not.toHaveBeenCalled();
    expect(host.current().models?.['my-pythinker/kimi-for-coding']).toBeDefined();
  });

  it('skips the API-key refresh when the managed endpoint returns no models', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-distributed-key',
        },
      },
      models: {
        'my-pythinker/kimi-for-coding': {
          provider: 'my-pythinker',
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['tool_use'],
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(
      async () =>
        new Response(JSON.stringify({ data: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result).toEqual({ changed: [], unchanged: [], failed: [] });
    expect(host.setConfig).not.toHaveBeenCalled();
    expect(host.current().models?.['my-pythinker/kimi-for-coding']).toBeDefined();
  });

  it('writes defaultProvider back when refreshing the provider it points at', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const host = makeRefreshHost({
      providers: {
        'my-pythinker': {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-distributed-key',
        },
      },
      models: {
        'my-pythinker/kimi-for-coding': {
          provider: 'my-pythinker',
          model: 'kimi-for-coding',
          maxContextSize: 262144,
          capabilities: ['tool_use'],
          displayName: 'Old Pythinker',
        },
      },
      defaultProvider: 'my-pythinker',
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(
      async () =>
        new Response(
          JSON.stringify({
            data: [
              {
                id: 'kimi-for-coding',
                limit: { context: 262144 },
                reasoning: { type: 'both' },
                display_name: 'Fresh Pythinker',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.changed).toHaveLength(1);
    // The v1 removeProvider RPC clears defaultProvider when it points at the
    // refreshed provider; the setConfig patch must carry the original value
    // back.
    expect(host.setConfig).toHaveBeenCalledWith(
      expect.objectContaining({ defaultProvider: 'my-pythinker' }),
    );
    expect(host.current()['defaultProvider']).toBe('my-pythinker');
  });

  it('leaves registry-sourced providers at the managed base URL to the registry branch', async () => {
    const baseUrl = 'https://api.managed.example.test/coding/v1';
    vi.stubEnv('PYTHINKER_CODE_BASE_URL', baseUrl);
    const registryUrl = 'https://registry.example.test/v1/models/api.json';
    const host = makeRefreshHost({
      providers: {
        custom: {
          type: 'pythinker',
          baseUrl,
          apiKey: 'sk-test-token',
          source: { kind: 'apiJson', url: registryUrl, apiKey: 'sk-test-token' },
        },
      },
      models: {
        'custom/m1': {
          provider: 'custom',
          model: 'm1',
          maxContextSize: 131072,
          capabilities: ['tool_use'],
          displayName: 'm1',
        },
      },
      telemetry: true,
    } as unknown as ManagedPythinkerConfigShape);

    const fetchMock = vi.fn<FetchMock>(async (input) => {
      expect(fetchInputUrl(input)).toBe(registryUrl);
      return new Response(
        JSON.stringify({
          custom: {
            id: 'custom',
            name: 'Custom',
            api: baseUrl,
            type: 'pythinker',
            models: { m1: { id: 'm1' } },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await refreshProviderModels({
      getConfig: async () => host.current(),
      removeProvider: host.removeProvider,
      setConfig: host.setConfig,
      resolveOAuthToken: vi.fn(),
    });

    expect(result.failed).toEqual([]);
    expect(result.unchanged).toEqual(['custom']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(host.setConfig).not.toHaveBeenCalled();
  });
});
