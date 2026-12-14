import type { MenuGroupConfig, RouteConfig } from './types';

export const menuGroups: MenuGroupConfig[] = [
  { key: 'home', titleKey: 'group.home', icon: 'home', order: 10 },
  { key: 'members', titleKey: 'group.members', icon: 'users', order: 20 },
  { key: 'resources', titleKey: 'group.resources', icon: 'link', order: 30 },
  { key: 'knowledge', titleKey: 'group.knowledge', icon: 'book', order: 40 },
  { key: 'activity', titleKey: 'group.activity', icon: 'calendar', order: 50 },
  { key: 'data', titleKey: 'group.data', icon: 'chart', order: 60 },
  { key: 'system', titleKey: 'group.system', icon: 'settings', order: 70 },
];

export const routeConfigs: RouteConfig[] = [
  {
    key: 'member-edit',
    path: '/members/:id/edit',
    titleKey: 'menu.memberEdit',
    group: 'members',
    module: 'members',
    permissions: ['member:update'],
    hideInMenu: true,
  },
  {
    key: 'member-detail',
    path: '/members/:id',
    titleKey: 'menu.memberDetail',
    group: 'members',
    module: 'members',
    permissions: ['member:read'],
    hideInMenu: true,
  },
  {
    key: 'member-doc',
    path: '/knowledge/:docId',
    titleKey: 'menu.memberDoc',
    group: 'knowledge',
    module: 'knowledge',
    permissions: ['knowledge:read'],
    hideInMenu: true,
  },
  {
    key: 'workbench',
    path: '/workbench',
    titleKey: 'menu.workbench',
    group: 'home',
    module: 'home',
    icon: 'home',
    order: 10,
  },
  {
    key: 'overview',
    path: '/overview',
    titleKey: 'menu.overview',
    group: 'home',
    module: 'home',
    icon: 'chart',
    permissions: ['report:read'],
    order: 20,
  },
  {
    key: 'members',
    path: '/members',
    titleKey: 'menu.members',
    group: 'members',
    module: 'members',
    icon: 'users',
    permissions: ['member:read'],
    badgeKey: 'members.pending',
    order: 10,
  },
  {
    key: 'member-tags',
    path: '/members/tags',
    titleKey: 'menu.memberTags',
    group: 'members',
    module: 'members',
    icon: 'users',
    permissions: ['member:update'],
    order: 20,
  },
  {
    key: 'companies',
    path: '/companies',
    titleKey: 'menu.companies',
    group: 'members',
    module: 'members',
    icon: 'users',
    permissions: ['company:read'],
    order: 30,
  },
  {
    key: 'resources',
    path: '/resources',
    titleKey: 'menu.resources',
    group: 'resources',
    module: 'resources',
    icon: 'link',
    permissions: ['resource:read'],
    order: 10,
  },
  {
    key: 'opportunities',
    path: '/opportunities',
    titleKey: 'menu.opportunities',
    group: 'resources',
    module: 'resources',
    icon: 'link',
    permissions: ['opportunity:read'],
    badgeKey: 'opportunities.followup',
    order: 20,
  },
  {
    key: 'matchmaking',
    path: '/matchmaking',
    titleKey: 'menu.matchmaking',
    group: 'resources',
    module: 'resources',
    icon: 'link',
    permissions: ['match:read'],
    order: 30,
  },
  {
    key: 'knowledge',
    path: '/knowledge',
    titleKey: 'menu.knowledge',
    group: 'knowledge',
    module: 'knowledge',
    icon: 'book',
    permissions: ['knowledge:read'],
    badgeKey: 'knowledge.review',
    order: 10,
  },
  {
    key: 'sop',
    path: '/knowledge/sop',
    titleKey: 'menu.sop',
    group: 'knowledge',
    module: 'knowledge',
    icon: 'book',
    permissions: ['sop:read'],
    order: 20,
  },
  {
    key: 'tdesign-docs',
    path: 'https://tdesign.tencent.com/react/components/menu',
    titleKey: 'menu.tdesignDocs',
    group: 'knowledge',
    module: 'knowledge',
    icon: 'book',
    external: true,
    order: 30,
  },
  {
    key: 'activities',
    path: '/activities',
    titleKey: 'menu.activities',
    group: 'activity',
    module: 'activity',
    icon: 'calendar',
    permissions: ['activity:read'],
    badgeKey: 'activities.today',
    order: 10,
  },
  {
    key: 'checkin',
    path: '/activities/checkin',
    titleKey: 'menu.checkin',
    group: 'activity',
    module: 'activity',
    icon: 'calendar',
    permissions: ['activity:checkin'],
    order: 20,
  },
  {
    key: 'reports',
    path: '/reports',
    titleKey: 'menu.reports',
    group: 'data',
    module: 'data',
    icon: 'chart',
    permissions: ['report:read'],
    order: 10,
  },
  {
    key: 'exports',
    path: '/exports',
    titleKey: 'menu.exports',
    group: 'data',
    module: 'data',
    icon: 'chart',
    permissions: ['export:manage'],
    order: 20,
  },
  {
    key: 'settings',
    path: '/settings',
    titleKey: 'menu.settings',
    group: 'system',
    module: 'system',
    icon: 'settings',
    permissions: ['system:setting:read'],
    order: 10,
  },
  {
    key: 'users',
    path: '/settings/users',
    titleKey: 'menu.users',
    group: 'system',
    module: 'system',
    icon: 'settings',
    permissions: ['system:user:read'],
    order: 20,
  },
  {
    key: 'audit',
    path: '/settings/audit',
    titleKey: 'menu.audit',
    group: 'system',
    module: 'system',
    icon: 'settings',
    permissions: ['system:audit:read'],
    badgeKey: 'system.audit',
    order: 30,
  },
];

function specificity(path: string): number {
  return path
    .split('/')
    .filter((part) => part.length > 0)
    .reduce((score, part) => score + (part.startsWith(':') ? 1 : 10 + part.length), 0);
}

export function findRouteConfigByPath(pathname: string): RouteConfig | undefined {
  const candidates = routeConfigs
    .filter((config) => !config.external && !config.path.includes('*'))
    .slice()
    .sort((a, b) => specificity(b.path) - specificity(a.path));
  for (const config of candidates) {
    if (matchPathPattern(config.path, pathname)) return config;
  }
  return undefined;
}

export function matchPathPattern(pattern: string, pathname: string): boolean {
  const cleanPath = pathname.split('?')[0].split('#')[0];
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = cleanPath.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return false;
  return patternParts.every((part, index) => part.startsWith(':') || part === pathParts[index]);
}
