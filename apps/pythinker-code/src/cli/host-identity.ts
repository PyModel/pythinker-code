/**
 * Pythinker Code host identity and product User-Agent.
 */

import { createPythinkerUserAgent, type PythinkerHostIdentity } from '@pymodel/pythinker-code-oauth';

import { CLI_MSH_PLATFORM, CLI_USER_AGENT_PRODUCT } from '#/constant/app';

import { getVersion } from './version';

export function createPythinkerCodeHostIdentity(version = getVersion()): PythinkerHostIdentity {
  return {
    productName: CLI_USER_AGENT_PRODUCT,
    version,
    platform: CLI_MSH_PLATFORM,
  };
}

/**
 * Product User-Agent (`pythinker-code-cli/<version>`) for ad-hoc outbound fetches
 * that don't go through the provider pipeline (registry / catalog imports).
 */
export function createPythinkerCodeUserAgent(version = getVersion()): string {
  return createPythinkerUserAgent(createPythinkerCodeHostIdentity(version));
}
