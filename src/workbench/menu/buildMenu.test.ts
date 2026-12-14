import { describe, expect, it } from 'vitest';
import { permissionsForRole } from '../session';
import { buildMenu, collectBadgeKeys, flattenMenuItems, hasAllPermissions } from './buildMenu';
import { menuGroups, routeConfigs } from './menuConfig';
import type { MenuGroupConfig, ModuleKey, RouteConfig } from './types';

const ALL_MODULES: ModuleKey[] = [
  'home',
  'members',
  'resources',
  'knowledge',
  'activity',
  'data',
  'system',
];

const testGroups: MenuGroupConfig[] = [
  { key: 'g1', titleKey: 'group.members', icon: 'users', order: 20 },
  { key: 'g2', titleKey: 'group.resources', icon: 'link', order: 10 },
];

const testRoutes: RouteConfig[] = [
  { key: 'a-only', path: '/a', titleKey: 'menu.members', group: 'g1', module: 'home', permissions: ['a'], order: 10 },
  { key: 'both', path: '/both', titleKey: 'menu.opportunities', group: 'g1', module: 'home', permissions: ['a', 'b'], order: 20 },
  { key: 'free', path: '/free', titleKey: 'menu.workbench', group: 'g1', module: 'home', order: 30 },
  { key: 'b-only', path: '/b', titleKey: 'menu.matchmaking', group: 'g2', module: 'home', permissions: ['b'], order: 10 },
  { key: 'system-item', path: '/sys', titleKey: 'menu.settings', group: 'g2', module: 'system', order: 20 },
  { key: 'hidden-item', path: '/hidden', titleKey: 'menu.memberDetail', group: 'g1', module: 'home', hideInMenu: true },
  { key: 'ghost-group', path: '/ghost', titleKey: 'menu.overview', group: 'missing-group', module: 'home' },
];

const itemKeys = (groups: ReturnType<typeof buildMenu>): string[] =>
  flattenMenuItems(groups).map((item) => item.key);

describe('AC1 权限过滤：只有权限 a 的用户只看到要求 a 或无权限要求的菜单项', () => {
  it('只保留权限码全部满足的项与无权限要求的项', () => {
    const groups = buildMenu({
      routes: testRoutes,
      groups: testGroups,
      permissions: ['a'],
      enabledModules: ['home'],
    });
    const keys = itemKeys(groups);

    expect(keys).toContain('a-only');
    expect(keys).toContain('free');
    expect(keys).not.toContain('both');
    expect(keys).not.toContain('b-only');
    expect(keys).not.toContain('hidden-item');
    expect(keys).not.toContain('ghost-group');

    const items = flattenMenuItems(groups);
    expect(items.every((item) => item.permissions.every((code) => code === 'a'))).toBe(true);
  });

  it('权限并集判定：缺少任一权限码即隐藏', () => {
    expect(hasAllPermissions(['a', 'b'], ['a', 'b', 'c'])).toBe(true);
    expect(hasAllPermissions(['a', 'b'], ['a'])).toBe(false);
    expect(hasAllPermissions(undefined, [])).toBe(true);
    expect(hasAllPermissions([], ['a'])).toBe(true);
  });

  it('真实菜单配置：只读角色看不到会员标签、商机看板与系统设置', () => {
    const groups = buildMenu({
      routes: routeConfigs,
      groups: menuGroups,
      permissions: permissionsForRole('viewer'),
      enabledModules: ALL_MODULES,
    });
    const keys = itemKeys(groups);

    expect(keys).toEqual(expect.arrayContaining(['workbench', 'members', 'knowledge', 'reports']));
    expect(keys).not.toContain('member-tags');
    expect(keys).not.toContain('opportunities');
    expect(keys).not.toContain('users');
    expect(groups.map((group) => group.key)).not.toContain('system');
  });
});

describe('AC2 子项全部被隐藏的分组不渲染', () => {
  it('整组无可见子项时分组消失', () => {
    const groups = buildMenu({
      routes: testRoutes,
      groups: testGroups,
      permissions: [],
      enabledModules: ['home'],
    });

    expect(groups.map((group) => group.key)).toEqual(['g1']);
    expect(itemKeys(groups)).toEqual(['free']);
  });

  it('只有隐藏路由的分组同样不渲染', () => {
    const onlyHidden: RouteConfig[] = [
      { key: 'detail', path: '/detail/:id', titleKey: 'menu.memberDetail', group: 'g1', module: 'home', hideInMenu: true },
      { key: 'edit', path: '/detail/:id/edit', titleKey: 'menu.memberEdit', group: 'g1', module: 'home', hideInMenu: true },
    ];
    const groups = buildMenu({
      routes: onlyHidden,
      groups: testGroups,
      permissions: permissionsForRole('admin'),
      enabledModules: ALL_MODULES,
    });
    expect(groups).toEqual([]);
  });
});

describe('菜单生成的其他约定', () => {
  it('按 menuGroups.order 排序分组，按菜单项 order 排序子项', () => {
    const groups = buildMenu({
      routes: testRoutes,
      groups: testGroups,
      permissions: ['a', 'b'],
      enabledModules: ['home', 'system'],
    });
    expect(groups.map((group) => group.key)).toEqual(['g2', 'g1']);
    expect(groups[1].children.map((item) => item.key)).toEqual(['a-only', 'both', 'free']);
  });

  it('模块开关关闭时对应菜单项被隐藏', () => {
    const withSystem = buildMenu({
      routes: testRoutes,
      groups: testGroups,
      permissions: ['a', 'b'],
      enabledModules: ['home', 'system'],
    });
    const withoutSystem = buildMenu({
      routes: testRoutes,
      groups: testGroups,
      permissions: ['a', 'b'],
      enabledModules: ['home'],
    });
    expect(itemKeys(withSystem)).toContain('system-item');
    expect(itemKeys(withoutSystem)).not.toContain('system-item');
  });

  it('外链菜单项保留 external 标记，角标 key 去重收集', () => {
    const groups = buildMenu({
      routes: routeConfigs,
      groups: menuGroups,
      permissions: permissionsForRole('admin'),
      enabledModules: ALL_MODULES,
    });
    const items = flattenMenuItems(groups);
    const external = items.find((item) => item.key === 'tdesign-docs');
    expect(external?.external).toBe(true);
    expect(external?.path.startsWith('https://')).toBe(true);
    expect(collectBadgeKeys(groups).sort()).toEqual([
      'activities.today',
      'knowledge.review',
      'members.pending',
      'opportunities.followup',
      'system.audit',
    ]);
  });
});
