import { useMemo, useState, type ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Layout } from 'tdesign-react';
import { useBadgePolling } from '../badge/useBadgePolling';
import { useFeatureFlags } from '../featureFlags';
import { t } from '../i18n';
import { findActiveMenuKey } from '../menu/active';
import { buildBreadcrumb } from '../menu/breadcrumb';
import { buildMenu, collectBadgeKeys, flattenMenuItems } from '../menu/buildMenu';
import { findRouteConfigByPath, menuGroups, routeConfigs } from '../menu/menuConfig';
import { readExpandedGroups, writeExpandedGroups } from '../menu/storage';
import { DEMO_ORGS } from '../orgs';
import { ROLES, useSession, type RoleId } from '../session';
import { SideMenu } from './SideMenu';

function HeaderTool({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="wb-field">
      <span className="wb-field__label">{label}</span>
      {children}
    </label>
  );
}

export function WorkbenchLayout() {
  const { session, setRoleId, setOrgId } = useSession();
  const { status, modules, error, reload } = useFeatureFlags();
  const location = useLocation();
  const navigate = useNavigate();

  const groups = useMemo(
    () =>
      buildMenu({
        routes: routeConfigs,
        groups: menuGroups,
        permissions: session.permissions,
        enabledModules: modules,
      }),
    [session.permissions, modules],
  );

  const activeKey = useMemo(
    () => findActiveMenuKey(flattenMenuItems(groups), location.pathname),
    [groups, location.pathname],
  );

  const [expandedKeys, setExpandedKeys] = useState<string[]>(() => readExpandedGroups());

  const badgeKeys = useMemo(() => collectBadgeKeys(groups), [groups]);
  const { counts: badgeCounts } = useBadgePolling({
    keys: badgeKeys,
    orgId: session.orgId,
  });

  const breadcrumbItems = useMemo(() => {
    const config = findRouteConfigByPath(location.pathname);
    if (!config) return [];
    return buildBreadcrumb({ route: config, groups, pathname: location.pathname });
  }, [groups, location.pathname]);

  const toggleGroup = (groupKey: string): void => {
    const next = expandedKeys.includes(groupKey)
      ? expandedKeys.filter((key) => key !== groupKey)
      : [...expandedKeys, groupKey];
    setExpandedKeys(next);
    writeExpandedGroups(next);
  };

  return (
    <Layout className="wb-layout">
      <Layout.Header className="wb-header">
        <div className="wb-brand">
          <span className="wb-brand__mark" aria-hidden="true">
            MS
          </span>
          <div className="wb-brand__text">
            <p className="wb-brand__title">{t('app.title')}</p>
            <p className="wb-brand__subtitle">{t('app.subtitle')}</p>
          </div>
        </div>
        <div className="wb-header__tools">
          <HeaderTool label={t('session.org')}>
            <select
              aria-label={t('session.org')}
              value={session.orgId}
              onChange={(event) => setOrgId(event.target.value)}
            >
              {DEMO_ORGS.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.label}
                </option>
              ))}
            </select>
          </HeaderTool>
          <HeaderTool label={t('session.role')}>
            <select
              aria-label={t('session.role')}
              value={session.roleId}
              onChange={(event) => setRoleId(event.target.value as RoleId)}
            >
              {ROLES.map((role) => (
                <option key={role.id} value={role.id}>
                  {t(role.labelKey)}
                </option>
              ))}
            </select>
          </HeaderTool>
          <div className="wb-user">
            <Avatar size="small">{session.displayName.slice(0, 1)}</Avatar>
            <span className="wb-user__name">{session.displayName}</span>
          </div>
        </div>
      </Layout.Header>
      <Layout className="wb-body">
        <Layout.Aside className="wb-aside">
          <SideMenu
            groups={groups}
            activeKey={activeKey}
            expandedKeys={expandedKeys}
            badgeCounts={badgeCounts}
            onToggleGroup={toggleGroup}
            onSelect={(path) => navigate(path)}
          />
        </Layout.Aside>
        <Layout.Content className="wb-content">
          <div className="wb-statusbar">
            {status === 'loading' ? (
              <p className="wb-status" role="status">
                {t('flags.loading')}
              </p>
            ) : null}
            {status === 'error' ? (
              <div className="wb-alert" role="alert">
                <span>
                  {t('flags.error')}：{error}
                </span>
                <button type="button" className="wb-alert__action" onClick={reload}>
                  {t('flags.retry')}
                </button>
              </div>
            ) : null}
          </div>
          <nav className="wb-breadcrumb" aria-label={t('breadcrumb.aria')}>
            {breadcrumbItems.map((item, index) => {
              const isLast = index === breadcrumbItems.length - 1;
              return (
                <span key={item.key} className="wb-breadcrumb__item">
                  {index > 0 ? (
                    <span className="wb-breadcrumb__sep" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                  <span
                    className={isLast ? 'wb-breadcrumb__text is-current' : 'wb-breadcrumb__text'}
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {t(item.titleKey)}
                  </span>
                </span>
              );
            })}
          </nav>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
