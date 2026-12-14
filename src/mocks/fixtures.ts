import type { BadgeCounts, FeatureFlagsPayload, ModuleKey } from '../workbench/menu/types';
import { DEMO_ORGS, DEFAULT_ORG_ID } from '../workbench/orgs';

export const ALL_MODULES: ModuleKey[] = [
  'home',
  'members',
  'resources',
  'knowledge',
  'activity',
  'data',
  'system',
];

/** 演示组织 A 关闭「活动」模块，用于验证模块开关；演示组织 B 全开。 */
const ORG_MODULE_FIXTURES: Record<string, ModuleKey[]> = {
  [DEMO_ORGS[0].id]: ALL_MODULES.filter((module) => module !== 'activity'),
  [DEMO_ORGS[1].id]: [...ALL_MODULES],
};

export const BADGE_FIXTURES: BadgeCounts = {
  'members.pending': 12,
  'opportunities.followup': 5,
  'activities.today': 3,
  'knowledge.review': 8,
  'system.audit': 2,
};

export const FIXTURE_UPDATED_AT = '2026-01-05T08:00:00.000Z';

export function resolveFeatureFlags(orgId: string): FeatureFlagsPayload {
  const modules = ORG_MODULE_FIXTURES[orgId] ?? ORG_MODULE_FIXTURES[DEFAULT_ORG_ID];
  return { orgId, modules: [...modules], updatedAt: FIXTURE_UPDATED_AT };
}

export function resolveBadgeCounts(orgId: string, keys: readonly string[]): BadgeCounts {
  const bump = orgId === DEMO_ORGS[1].id ? 1 : 0;
  const counts: BadgeCounts = {};
  for (const key of keys) {
    counts[key] = (BADGE_FIXTURES[key] ?? 0) + bump;
  }
  return counts;
}
