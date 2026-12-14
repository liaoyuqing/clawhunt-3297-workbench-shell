export const EXPANDED_GROUPS_STORAGE_KEY = 'workbench.sidebar.expandedGroups.v1';

export const DEFAULT_EXPANDED_GROUPS = ['home', 'members'];

function resolveStorage(storage?: Storage): Storage | undefined {
  if (storage) return storage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    return undefined;
  }
  return undefined;
}

export function readExpandedGroups(storage?: Storage): string[] {
  const target = resolveStorage(storage);
  if (!target) return [...DEFAULT_EXPANDED_GROUPS];
  try {
    const raw = target.getItem(EXPANDED_GROUPS_STORAGE_KEY);
    if (!raw) return [...DEFAULT_EXPANDED_GROUPS];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_EXPANDED_GROUPS];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [...DEFAULT_EXPANDED_GROUPS];
  }
}

export function writeExpandedGroups(keys: readonly string[], storage?: Storage): void {
  const target = resolveStorage(storage);
  if (!target) return;
  try {
    target.setItem(EXPANDED_GROUPS_STORAGE_KEY, JSON.stringify(keys));
  } catch {
    // 隐私模式或配额满时静默降级为仅内存状态
  }
}
