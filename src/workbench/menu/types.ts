export type ModuleKey =
  | 'home'
  | 'members'
  | 'resources'
  | 'knowledge'
  | 'activity'
  | 'data'
  | 'system';

export interface MenuGroupConfig {
  key: string;
  titleKey: string;
  icon: string;
  order: number;
}

export interface RouteConfig {
  key: string;
  path: string;
  titleKey: string;
  group: string;
  module: ModuleKey;
  icon?: string;
  permissions?: string[];
  badgeKey?: string;
  external?: boolean;
  hideInMenu?: boolean;
  order?: number;
}

export interface MenuItemNode {
  key: string;
  titleKey: string;
  icon?: string;
  path: string;
  external: boolean;
  permissions: string[];
  module: ModuleKey;
  badgeKey?: string;
  order: number;
}

export interface MenuGroupNode {
  key: string;
  titleKey: string;
  icon?: string;
  order: number;
  children: MenuItemNode[];
}

export interface FeatureFlagsPayload {
  orgId: string;
  modules: ModuleKey[];
  updatedAt: string;
}

export type BadgeCounts = Record<string, number>;

export interface BreadcrumbItem {
  key: string;
  titleKey: string;
  path?: string;
}
