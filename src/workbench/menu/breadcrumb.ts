import { findActiveMenuKey } from './active';
import { flattenMenuItems } from './buildMenu';
import type { BreadcrumbItem, MenuGroupNode, RouteConfig } from './types';

export interface BuildBreadcrumbInput {
  route: RouteConfig;
  groups: readonly MenuGroupNode[];
  pathname: string;
}

/**
 * 面包屑：分组标题 → 命中的菜单项（隐藏的详情/编辑路由取最长前缀父项）→ 当前路由。
 */
export function buildBreadcrumb(input: BuildBreadcrumbInput): BreadcrumbItem[] {
  const group = input.groups.find((item) => item.key === input.route.group);
  const items: BreadcrumbItem[] = [];

  if (group) {
    items.push({ key: 'group:' + group.key, titleKey: group.titleKey });
  }

  const activeKey = findActiveMenuKey(flattenMenuItems(input.groups), input.pathname);
  if (activeKey && activeKey !== input.route.key) {
    const parent = flattenMenuItems(input.groups).find((item) => item.key === activeKey);
    if (parent) {
      items.push({ key: 'item:' + parent.key, titleKey: parent.titleKey, path: parent.path });
    }
  }

  items.push({ key: 'route:' + input.route.key, titleKey: input.route.titleKey });
  return items;
}
