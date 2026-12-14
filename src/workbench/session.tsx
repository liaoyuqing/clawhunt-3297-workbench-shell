import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { FeatureFlagsProvider } from './featureFlags';
import { DEFAULT_ORG_ID } from './orgs';

export type RoleId = 'admin' | 'ops' | 'viewer';

export interface RoleDefinition {
  id: RoleId;
  labelKey: string;
  permissions: string[];
}

export const ROLES: RoleDefinition[] = [
  {
    id: 'admin',
    labelKey: 'role.admin',
    permissions: [
      'member:read',
      'member:update',
      'company:read',
      'resource:read',
      'opportunity:read',
      'match:read',
      'knowledge:read',
      'sop:read',
      'activity:read',
      'activity:checkin',
      'report:read',
      'export:manage',
      'system:setting:read',
      'system:user:read',
      'system:audit:read',
    ],
  },
  {
    id: 'ops',
    labelKey: 'role.ops',
    permissions: [
      'member:read',
      'member:update',
      'company:read',
      'resource:read',
      'opportunity:read',
      'match:read',
      'knowledge:read',
      'sop:read',
      'activity:read',
      'activity:checkin',
      'report:read',
    ],
  },
  {
    id: 'viewer',
    labelKey: 'role.viewer',
    permissions: ['member:read', 'knowledge:read', 'report:read'],
  },
];

export function permissionsForRole(roleId: RoleId): string[] {
  const role = ROLES.find((item) => item.id === roleId);
  return role ? [...role.permissions] : [];
}

export interface SessionState {
  userId: string;
  displayName: string;
  roleId: RoleId;
  orgId: string;
  permissions: string[];
}

export interface SessionContextValue {
  session: SessionState;
  setRoleId: (roleId: RoleId) => void;
  setOrgId: (orgId: string) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export interface AppProvidersProps {
  children: ReactNode;
  initialRole?: RoleId;
  initialOrgId?: string;
}

export function AppProviders({
  children,
  initialRole = 'admin',
  initialOrgId = DEFAULT_ORG_ID,
}: AppProvidersProps) {
  const [roleId, setRoleId] = useState<RoleId>(initialRole);
  const [orgId, setOrgId] = useState<string>(initialOrgId);

  const session = useMemo<SessionState>(
    () => ({
      userId: 'user-demo-01',
      displayName: '演示账号',
      roleId,
      orgId,
      permissions: permissionsForRole(roleId),
    }),
    [roleId, orgId],
  );

  const value = useMemo<SessionContextValue>(
    () => ({ session, setRoleId, setOrgId }),
    [session],
  );

  return (
    <SessionContext.Provider value={value}>
      <FeatureFlagsProvider orgId={orgId}>{children}</FeatureFlagsProvider>
    </SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession 必须在 AppProviders 内使用');
  return value;
}
