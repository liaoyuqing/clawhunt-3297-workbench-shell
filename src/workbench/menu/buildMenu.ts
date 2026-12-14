import type {
  MenuGroupConfig,
  MenuGroupNode,
  MenuItemNode,
  ModuleKey,
  RouteConfig,
} from './types';

export function hasAllPermissions(
  required: readonly string[] | undefined,
  granted: readonly string[],
): boolean {
  if (!required || required.length === 0) return true;
  return required.every((code) => granted.includes(code));
}

export function isModuleEnabled(
  module: ModuleKey,
  enabledModules: readonly ModuleKey[] | undefined,
): boolean {
  return Array.isArray(enabledModules) && enabledModules.includes(module);
}

export interface BuildMenuInput {
  routes: readonly RouteConfig[];
  groups: readonly MenuGroupConfig[];
  permissions: readonly string[];
  enabledModules: readonly ModuleKey[];
}

function toMenuItem(route: RouteConfig): MenuItemNode {
  return {
    key: route.key,
    titleKey: route.titleKey,
    icon: route.icon,
    path: route.path,
    external: route.external === true,
    permissions: route.permissions ? [...route.permissions] : [],
    module: route.module,
    badgeKey: route.badgeKey,
    order: route.order ?? 0,
  };
}

/**
 * 菜单生成：路由配置（未设置 hideInMenu）先过模块开关，再过权限码，
 * 最后按 menuGroups 的分组与排序聚合；没有任何可见子项的分组整组丢弃。
 */
export function buildMenu(input: BuildMenuInput): MenuGroupNode[] {
  const groupConfigs = new Map<string, MenuGroupConfig>();
  for (const group of input.groups) groupConfigs.set(group.key, group);

  const nodes = new Map<string, MenuGroupNode>();
  for (const route of input.routes) {
    if (route.hideInMenu) continue;
    if (!isModuleEnabled(route.module, input.enabledModules)) continue;
    if (!hasAllPermissions(route.permissions, input.permissions)) continue;
    const groupConfig = groupConfigs.get(route.group);
    if (!groupConfig) continue;

    let node = nodes.get(groupConfig.key);
    if (!node) {
      node = {
        key: groupConfig.key,
        titleKey: groupConfig.titleKey,
        icon: groupConfig.icon,
        order: groupConfig.order,
        children: [],
      };
      nodes.set(groupConfig.key, node);
    }
    node.children.push(toMenuItem(route));
  }

  return [...nodes.values()]
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key))
    .map((node) => ({
      ...node,
      children: node.children.slice().sort((a, b) => a.order - b.order || a.key.localeCompare(b.key)),
    }));
}

export function flattenMenuItems(groups: readonly MenuGroupNode[]): MenuItemNode[] {
  return groups.reduce<MenuItemNode[]>((items, group) => items.concat(group.children), []);
}

export function collectBadgeKeys(groups: readonly MenuGroupNode[]): string[] {
  const keys = new Set<string>();
  for (const item of flattenMenuItems(groups)) {
    if (item.badgeKey) keys.add(item.badgeKey);
  }
  return [...keys];
}

export function findMenuItemByKey(
  groups: readonly MenuGroupNode[],
  key: string | null,
): MenuItemNode | undefined {
  if (!key) return undefined;
  return flattenMenuItems(groups).find((item) => item.key === key);
}
