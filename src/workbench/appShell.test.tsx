import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App';
import { ALL_MODULES } from '../mocks/fixtures';
import { installMockFetch } from '../test/mockFetch';
import { EXPANDED_GROUPS_STORAGE_KEY } from './menu/storage';
import { AppProviders, type RoleId } from './session';

const ALL_GROUP_KEYS = ['home', 'members', 'resources', 'knowledge', 'activity', 'data', 'system'];

function renderApp(
  path: string,
  options: { role?: RoleId; expandAll?: boolean; orgId?: string; fixtureModules?: boolean } = {},
) {
  if (options.expandAll) {
    window.localStorage.setItem(EXPANDED_GROUPS_STORAGE_KEY, JSON.stringify(ALL_GROUP_KEYS));
  }
  const mock = installMockFetch({
    modules: ALL_MODULES,
    fixtureModules: options.fixtureModules,
  });
  const view = render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProviders initialRole={options.role ?? 'admin'} initialOrgId={options.orgId}>
        <AppRoutes />
      </AppProviders>
    </MemoryRouter>,
  );
  return { ...view, ...mock };
}

describe('AC3 访问 /members/123/edit 时高亮 /members 菜单项', () => {
  it('激活父级菜单并给出三级面包屑', async () => {
    renderApp('/members/123/edit', { expandAll: true });

    expect(await screen.findByRole('heading', { level: 1, name: '会员编辑' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /会员列表/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /会员列表/ })).toHaveClass('is-active');

    const breadcrumb = screen.getByRole('navigation', { name: '面包屑' });
    expect(breadcrumb).toHaveTextContent('会员与企业');
    expect(breadcrumb).toHaveTextContent('会员列表');
    expect(breadcrumb).toHaveTextContent('会员编辑');

    expect(screen.queryByRole('link', { name: /会员编辑/ })).toBeNull();
  });
});

describe('AC1 权限过滤在界面上的表现', () => {
  it('只读角色看不到无权菜单项与整组被过滤的分组', async () => {
    renderApp('/workbench', { role: 'viewer', expandAll: true });

    expect(await screen.findByRole('heading', { level: 1, name: '工作台首页' })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /会员列表/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '会员与企业' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '数据管理' })).toBeInTheDocument();

    expect(screen.queryByRole('link', { name: /会员标签/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /商机看板/ })).toBeNull();
    expect(screen.queryByRole('link', { name: /账号与角色/ })).toBeNull();
    expect(screen.queryByRole('button', { name: '资源与商机' })).toBeNull();
    expect(screen.queryByRole('button', { name: '系统设置' })).toBeNull();
  });

  it('同一组织下切换角色后菜单即时收缩', async () => {
    renderApp('/workbench', { role: 'admin', expandAll: true });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '系统设置' })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByRole('combobox', { name: '角色' }), { target: { value: 'viewer' } });
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: '系统设置' })).toBeNull();
    });
  });
});

describe('AC2 空分组与角标', () => {
  it('把组织从全开切到关闭活动模块的组织后，活动分组整体消失且其他分组仍在', async () => {
    renderApp('/workbench', { expandAll: true, orgId: 'org-demo-002', fixtureModules: true });
    await waitFor(() => {
      expect(screen.getByRole('button', { name: '活动' })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByRole('combobox', { name: '组织' }), {
      target: { value: 'org-demo-001' },
    });
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: '活动' })).toBeNull();
    });
    // 组织切换完成后菜单仍有其他分组，排除「加载中菜单为空」造成的假通过
    expect(screen.getByRole('button', { name: '会员与企业' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '系统设置' })).toBeInTheDocument();
  });

  it('菜单角标展示轮询结果，且一次请求批量带上全部角标 key', async () => {
    const { requestedUrls } = renderApp('/workbench');

    await waitFor(() => {
      const membersLink = screen.getByRole('link', { name: /会员列表/ });
      expect(within(membersLink).getByText('12')).toBeInTheDocument();
    });

    const badgeRequest = requestedUrls.find((url) => url.startsWith('/api/workbench/badges?'));
    expect(badgeRequest).toBeDefined();
    expect(badgeRequest).toContain('keys=');
    expect(badgeRequest).toContain('members.pending');
    expect(badgeRequest).toContain('knowledge.review');
    expect(badgeRequest).toContain('org_id=org-demo-001');
  });
});

describe('展开状态持久化与未知路由', () => {
  it('点击分组写入 localStorage，再次点击移除', async () => {
    renderApp('/workbench');

    const toggle = await screen.findByRole('button', { name: '会员与企业' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(toggle);
    expect(JSON.parse(window.localStorage.getItem(EXPANDED_GROUPS_STORAGE_KEY) ?? '[]')).toEqual([
      'home',
    ]);

    fireEvent.click(screen.getByRole('button', { name: '会员与企业' }));
    expect(
      JSON.parse(window.localStorage.getItem(EXPANDED_GROUPS_STORAGE_KEY) ?? '[]'),
    ).toEqual(['home', 'members']);
  });

  it('未知路由渲染 404 页面', async () => {
    renderApp('/nope');
    expect(await screen.findByTestId('not-found-page')).toBeInTheDocument();
  });
});