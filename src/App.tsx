import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkbenchLayout } from './workbench/components/WorkbenchLayout';
import { useFeatureFlags } from './workbench/featureFlags';
import { hasAllPermissions } from './workbench/menu/buildMenu';
import { routeConfigs } from './workbench/menu/menuConfig';
import type { RouteConfig } from './workbench/menu/types';
import { ForbiddenPage } from './workbench/pages/ForbiddenPage';
import { NotFoundPage } from './workbench/pages/NotFoundPage';
import { SectionPage } from './workbench/pages/SectionPage';
import { AppProviders, useSession } from './workbench/session';

export interface RouteGuardProps {
  config: RouteConfig;
  children: ReactNode;
}

/**
 * 路由闸门：模块开关关闭 → /404；权限码不足 → /403。
 * 模块开关未返回前不渲染业务页面，避免闪现无权限内容。
 */
export function RouteGuard({ config, children }: RouteGuardProps) {
  const { status, modules } = useFeatureFlags();
  const { session } = useSession();

  if (status === 'loading') {
    return (
      <p className="wb-route-pending" role="status">
        正在加载模块开关
      </p>
    );
  }
  if (!modules.includes(config.module)) {
    return <Navigate to="/404" replace />;
  }
  if (!hasAllPermissions(config.permissions, session.permissions)) {
    return <Navigate to="/403" replace />;
  }
  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<WorkbenchLayout />}>
        <Route index element={<Navigate to="/workbench" replace />} />
        {routeConfigs.map((config) => (
          <Route
            key={config.key}
            path={config.path}
            element={
              <RouteGuard config={config}>
                <SectionPage config={config} />
              </RouteGuard>
            }
          />
        ))}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  );
}
