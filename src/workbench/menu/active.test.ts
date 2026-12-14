import { describe, expect, it } from 'vitest';
import { permissionsForRole } from '../session';
import { findActiveMenuKey, matchesPathPrefix, normalizePathname } from './active';
import { buildBreadcrumb } from './breadcrumb';
import { buildMenu, flattenMenuItems } from './buildMenu';
import { findRouteConfigByPath, menuGroups, routeConfigs } from './menuConfig';
import type { ModuleKey } from './types';

const ALL_MODULES: ModuleKey[] = [
  'home',
  'members',
  'resources',
  'knowledge',
  'activity',
  'data',
  'system',
];

function adminMenu() {
  return buildMenu({
    routes: routeConfigs,
    groups: menuGroups,
    permissions: permissionsForRole('admin'),
    enabledModules: ALL_MODULES,
  });
}

describe('AC3 激活态：最长前缀匹配', () => {
  it('访问 /members/123/edit 高亮 /members 菜单项', () => {
    const groups = adminMenu();
    expect(findActiveMenuKey(flattenMenuItems(groups), '/members/123/edit')).toBe('members');
  });

  it('更长的前缀优先：/members/tags/12 命中会员标签而不是会员列表', () => {
    const groups = adminMenu();
    expect(findActiveMenuKey(flattenMenuItems(groups), '/members/tags/12')).toBe('member-tags');
  });

  it('前缀必须落在路径分段边界：/members-archive 不高亮会员', () => {
    const groups = adminMenu();
    expect(findActiveMenuKey(flattenMenuItems(groups), '/members-archive')).toBeNull();
  });

  it('忽略查询串、hash 与末尾斜杠', () => {
    const groups = adminMenu();
    const items = flattenMenuItems(groups);
    expect(findActiveMenuKey(items, '/members?tab=pending')).toBe('members');
    expect(findActiveMenuKey(items, '/members/')).toBe('members');
    expect(findActiveMenuKey(items, '/members#top')).toBe('members');
    expect(findActiveMenuKey(items, '/workbench')).toBe('workbench');
  });

  it('路径归一化与外链排除', () => {
    expect(normalizePathname('')).toBe('/');
    expect(normalizePathname('/members//')).toBe('/members');
    expect(normalizePathname('members/123')).toBe('/members/123');
    expect(matchesPathPrefix('/members/123', '/members')).toBe(true);
    expect(matchesPathPrefix('/', '/')).toBe(true);
    expect(matchesPathPrefix('/members', '/')).toBe(false);

    const groups = adminMenu();
    const external = flattenMenuItems(groups).find((item) => item.external);
    expect(external).toBeDefined();
    const path = external ? new URL(external.path).pathname : '/';
    expect(findActiveMenuKey(flattenMenuItems(groups), path)).not.toBe(external?.key);
  });
});

describe('路由匹配与面包屑', () => {
  it('/members/123/edit 命中隐藏的会员编辑路由', () => {
    expect(findRouteConfigByPath('/members/123/edit')?.key).toBe('member-edit');
    expect(findRouteConfigByPath('/members/123')?.key).toBe('member-detail');
    expect(findRouteConfigByPath('/members/tags')?.key).toBe('member-tags');
    expect(findRouteConfigByPath('/members')?.key).toBe('members');
    expect(findRouteConfigByPath('/nope')).toBeUndefined();
  });

  it('面包屑为 分组 / 父菜单项 / 当前路由', () => {
    const groups = adminMenu();
    const config = findRouteConfigByPath('/members/123/edit');
    expect(config).toBeDefined();
    if (!config) return;
    const crumbs = buildBreadcrumb({ route: config, groups, pathname: '/members/123/edit' });
    expect(crumbs.map((item) => item.titleKey)).toEqual([
      'group.members',
      'menu.members',
      'menu.memberEdit',
    ]);
    expect(crumbs[1].path).toBe('/members');
  });
});
