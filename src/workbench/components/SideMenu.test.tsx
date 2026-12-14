import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildMenu } from '../menu/buildMenu';
import { menuGroups, routeConfigs } from '../menu/menuConfig';
import type { ModuleKey } from '../menu/types';
import { permissionsForRole } from '../session';
import { SideMenu } from './SideMenu';

const ALL_MODULES: ModuleKey[] = [
  'home',
  'members',
  'resources',
  'knowledge',
  'activity',
  'data',
  'system',
];

function renderMenu(overrides: Partial<Parameters<typeof SideMenu>[0]> = {}) {
  const groups = buildMenu({
    routes: routeConfigs,
    groups: menuGroups,
    permissions: permissionsForRole('admin'),
    enabledModules: ALL_MODULES,
  });
  const props = {
    groups,
    activeKey: 'members' as string | null,
    expandedKeys: ['home', 'members'],
    badgeCounts: { 'members.pending': 12 },
    onToggleGroup: vi.fn(),
    onSelect: vi.fn(),
    ...overrides,
  };
  render(<SideMenu {...props} />);
  return props;
}

describe('菜单组件', () => {
  it('渲染分组与展开子项，激活项带 aria-current', () => {
    renderMenu();
    expect(screen.getByRole('navigation', { name: '工作台主菜单' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '会员与企业' })).toHaveAttribute('aria-expanded', 'true');

    const active = screen.getByRole('link', { name: /会员列表/ });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active).toHaveClass('is-active');

    const inactive = screen.getByRole('link', { name: '工作台首页' });
    expect(inactive).not.toHaveAttribute('aria-current');
  });

  it('折叠的分组不渲染子项，点击分组切换回调携带分组 key', () => {
    const props = renderMenu({ expandedKeys: ['home'] });
    expect(screen.queryByRole('link', { name: /会员列表/ })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '会员与企业' }));
    expect(props.onToggleGroup).toHaveBeenCalledWith('members');
  });

  it('角标数字来自 badgeCounts，命中菜单链接', () => {
    renderMenu();
    const link = screen.getByRole('link', { name: /会员列表/ });
    expect(within(link).getByText('12')).toBeInTheDocument();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('外链菜单项新窗口打开并带 noopener', () => {
    renderMenu({ expandedKeys: ['knowledge'] });
    const link = screen.getByRole('link', { name: /组件文档/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('href')).toBe('https://tdesign.tencent.com/react/components/menu');
  });

  it('点击站内菜单项交给 onSelect 处理，不触发整页跳转', () => {
    const props = renderMenu();
    fireEvent.click(screen.getByRole('link', { name: /工作台首页/ }));
    expect(props.onSelect).toHaveBeenCalledWith('/workbench');
  });

  it('没有可见分组时给出空态文案', () => {
    renderMenu({ groups: [] });
    expect(screen.getByText('当前账号没有可见的菜单项')).toBeInTheDocument();
  });
});
