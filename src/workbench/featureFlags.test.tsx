import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { ALL_MODULES } from '../mocks/fixtures';
import { installMockFetch } from '../test/mockFetch';
import type { ModuleKey } from './menu/types';
import { EXPANDED_GROUPS_STORAGE_KEY } from './menu/storage';
import { AppProviders, type RoleId } from './session';

const ALL_GROUP_KEYS = ['home', 'members', 'resources', 'knowledge', 'activity', 'data', 'system'];

function renderApp(
  path: string,
  options: { modules?: ModuleKey[]; role?: RoleId; featureFlagsStatus?: number } = {},
) {
  window.localStorage.setItem(
    EXPANDED_GROUPS_STORAGE_KEY,
    JSON.stringify(ALL_GROUP_KEYS),
  );
  const mock = installMockFetch({
    modules: options.modules ?? ALL_MODULES,
    featureFlagsStatus: options.featureFlagsStatus,
  });
  const view = render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProviders initialRole={options.role ?? 'admin'}>
        <AppRoutes />
      </AppProviders>
    </MemoryRouter>,
  );
  return { ...view, ...mock };
}

describe('AC4 模块开关关闭的模块菜单不显示，直接访问其路由进入 /404', () => {
  it('活动模块关闭：菜单无活动分组，直接访问 /activities 进入 404', async () => {
    const modulesWithoutActivity = ALL_MODULES.filter((module) => module !== 'activity');
    const { requestedUrls } = renderApp('/activities', { modules: modulesWithoutActivity });

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument();
    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '活动' })).toBeNull();
    expect(screen.queryByRole('link', { name: /活动排期/ })).toBeNull();
    expect(
      requestedUrls.some((url) => url.startsWith('/api/workbench/feature-flags?org_id=')),
    ).toBe(true);
  });

  it('活动模块启用：菜单出现活动分组，/activities 正常渲染', async () => {
    renderApp('/activities', { modules: ALL_MODULES });

    expect(await screen.findByRole('heading', { level: 1, name: '活动排期' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '活动' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: /活动排期/ })).toHaveAttribute('aria-current', 'page');
  });

  it('数据模块关闭时 /reports 进入 404，其他模块页面不受影响', async () => {
    const modulesWithoutData = ALL_MODULES.filter((module) => module !== 'data');
    renderApp('/reports', { modules: modulesWithoutData });

    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '数据管理' })).toBeNull();
  });

  it('模块开关接口失败时给出告警，业务路由不渲染', async () => {
    renderApp('/workbench', { featureFlagsStatus: 500 });

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('模块开关加载失败');
    expect(await screen.findByRole('button', { name: '重试' })).toBeInTheDocument();
    expect(screen.getByTestId('not-found-page')).toBeInTheDocument();
  });
});

describe('权限不足的既有路由进入 403', () => {
  it('只读角色访问 /settings/users 进入 403', async () => {
    renderApp('/settings/users', { role: 'viewer' });

    expect(await screen.findByTestId('forbidden-page')).toBeInTheDocument();
    expect(screen.getByText('403')).toBeInTheDocument();
  });
});
