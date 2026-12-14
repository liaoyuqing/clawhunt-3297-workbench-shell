import type { BadgeCounts, FeatureFlagsPayload, ModuleKey } from '../menu/types';

export const FEATURE_FLAGS_PATH = '/api/workbench/feature-flags';
export const BADGE_COUNTS_PATH = '/api/workbench/badges';

export interface FetchResponseLike {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

export type FetchLike = (input: string) => Promise<FetchResponseLike>;

function defaultFetch(): FetchLike {
  return ((input: string) => fetch(input)) as unknown as FetchLike;
}

/** GET /api/workbench/feature-flags?org_id=... 由本组织启用的模块列表。 */
export async function fetchFeatureFlags(
  orgId: string,
  fetchImpl: FetchLike = defaultFetch(),
): Promise<FeatureFlagsPayload> {
  const response = await fetchImpl(
    FEATURE_FLAGS_PATH + '?org_id=' + encodeURIComponent(orgId),
  );
  if (!response.ok) {
    throw new Error('模块开关请求失败：HTTP ' + response.status);
  }
  const payload = (await response.json()) as Partial<FeatureFlagsPayload> | null;
  if (!payload || !Array.isArray(payload.modules)) {
    throw new Error('模块开关响应缺少 modules 字段');
  }
  return {
    orgId: typeof payload.orgId === 'string' ? payload.orgId : orgId,
    modules: payload.modules as ModuleKey[],
    updatedAt: typeof payload.updatedAt === 'string' ? payload.updatedAt : '',
  };
}

/** 角标一次性批量取数：keys 逗号拼接，只发一个请求。 */
export async function fetchBadgeCounts(
  keys: readonly string[],
  orgId: string,
  fetchImpl: FetchLike = defaultFetch(),
): Promise<BadgeCounts> {
  if (keys.length === 0) return {};
  const query =
    '?org_id=' + encodeURIComponent(orgId) +
    '&keys=' + keys.map((key) => encodeURIComponent(key)).join(',');
  const response = await fetchImpl(BADGE_COUNTS_PATH + query);
  if (!response.ok) {
    throw new Error('角标请求失败：HTTP ' + response.status);
  }
  const payload = (await response.json()) as { counts?: Record<string, unknown> } | null;
  const counts: BadgeCounts = {};
  const source = payload && payload.counts ? payload.counts : {};
  for (const key of keys) {
    const value = source[key];
    counts[key] = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  }
  return counts;
}
