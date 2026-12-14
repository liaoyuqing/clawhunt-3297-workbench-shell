import type { MenuItemNode } from './types';

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const withoutHash = pathname.split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  if (!withoutQuery) return '/';
  const withLeadingSlash = withoutQuery.startsWith('/') ? withoutQuery : '/' + withoutQuery;
  const trimmed = withLeadingSlash.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

export function matchesPathPrefix(pathname: string, basePath: string): boolean {
  const path = normalizePathname(pathname);
  const base = normalizePathname(basePath);
  if (base === '/') return path === '/';
  return path === base || path.startsWith(base + '/');
}

/**
 * 激活态：最长前缀匹配，且前缀必须落在路径分段边界上。
 * 例：/members/123/edit 命中 /members；/members-archive 不命中 /members。
 */
export function findActiveMenuKey(
  items: readonly MenuItemNode[],
  pathname: string,
): string | null {
  let matched: MenuItemNode | null = null;
  let matchedLength = -1;
  for (const item of items) {
    if (item.external) continue;
    if (!matchesPathPrefix(pathname, item.path)) continue;
    const length = normalizePathname(item.path).length;
    if (length > matchedLength) {
      matched = item;
      matchedLength = length;
    }
  }
  return matched ? matched.key : null;
}
