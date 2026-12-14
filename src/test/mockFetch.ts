import { vi } from 'vitest';
import { BADGE_COUNTS_PATH, FEATURE_FLAGS_PATH } from '../workbench/api/workbenchClient';
import type { ModuleKey } from '../workbench/menu/types';
import { BADGE_FIXTURES, FIXTURE_UPDATED_AT, resolveFeatureFlags } from '../mocks/fixtures';

export interface MockFetchOptions {
  modules?: ModuleKey[];
  featureFlagsStatus?: number;
  badgeStatus?: number;
  badgeCounts?: Record<string, number>;
  /** true 时按 org_id 使用 fixtures 中的组织模块配置，而不是固定 modules。 */
  fixtureModules?: boolean;
}

export interface MockFetchHandle {
  fetchMock: ReturnType<typeof vi.fn>;
  requestedUrls: string[];
}

interface JsonResponseLike {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

function jsonResponse(payload: unknown, status: number): JsonResponseLike {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  };
}

export function installMockFetch(options: MockFetchOptions = {}): MockFetchHandle {
  const requestedUrls: string[] = [];
  const fetchMock = vi.fn(async (input: string) => {
    requestedUrls.push(String(input));
    const url = new URL(String(input), 'http://workbench.mock');
    if (url.pathname === FEATURE_FLAGS_PATH) {
      const status = options.featureFlagsStatus ?? 200;
      const orgId = url.searchParams.get('org_id') ?? 'org-demo-001';
      if (status !== 200) return jsonResponse({ error: 'unavailable' }, status);
      const modules = options.fixtureModules
        ? resolveFeatureFlags(orgId).modules
        : options.modules ?? [];
      return jsonResponse({ orgId, modules, updatedAt: FIXTURE_UPDATED_AT }, status);
    }
    if (url.pathname === BADGE_COUNTS_PATH) {
      const status = options.badgeStatus ?? 200;
      if (status !== 200) return jsonResponse({ error: 'unavailable' }, status);
      const keys = (url.searchParams.get('keys') ?? '').split(',').filter(Boolean);
      const source = options.badgeCounts ?? BADGE_FIXTURES;
      const counts: Record<string, number> = {};
      for (const key of keys) counts[key] = source[key] ?? 0;
      return jsonResponse({ counts }, status);
    }
    return jsonResponse({ error: 'unexpected_path' }, 404);
  });
  vi.stubGlobal('fetch', fetchMock);
  return { fetchMock, requestedUrls };
}