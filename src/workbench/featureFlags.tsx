import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { fetchFeatureFlags } from './api/workbenchClient';
import type { FeatureFlagsPayload, ModuleKey } from './menu/types';

export type FeatureFlagsStatus = 'loading' | 'ready' | 'error';

export interface FeatureFlagsState {
  status: FeatureFlagsStatus;
  modules: ModuleKey[];
  error: string | null;
}

export interface FeatureFlagsContextValue extends FeatureFlagsState {
  reload: () => void;
}

const FeatureFlagsContext = createContext<FeatureFlagsContextValue | null>(null);

export interface FeatureFlagsProviderProps {
  orgId: string;
  children: ReactNode;
  fetcher?: (orgId: string) => Promise<FeatureFlagsPayload>;
}

export function FeatureFlagsProvider({
  orgId,
  children,
  fetcher = fetchFeatureFlags,
}: FeatureFlagsProviderProps) {
  const [state, setState] = useState<FeatureFlagsState>({
    status: 'loading',
    modules: [],
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    // 重新拉取时保留上一次的模块列表，避免刷新期间菜单整体消失；
    // 页面渲染仍由 status === 'loading' 拦截。
    setState((prev) => ({ status: 'loading', modules: prev.modules, error: null }));
    fetcher(orgId)
      .then((payload) => {
        if (!active) return;
        setState({ status: 'ready', modules: [...payload.modules], error: null });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          status: 'error',
          modules: [],
          error: error instanceof Error ? error.message : String(error),
        });
      });
    return () => {
      active = false;
    };
  }, [orgId, fetcher, reloadToken]);

  const reload = useCallback(() => {
    setReloadToken((token) => token + 1);
  }, []);

  const value = useMemo<FeatureFlagsContextValue>(
    () => ({ ...state, reload }),
    [state, reload],
  );

  return (
    <FeatureFlagsContext.Provider value={value}>{children}</FeatureFlagsContext.Provider>
  );
}

export function useFeatureFlags(): FeatureFlagsContextValue {
  const value = useContext(FeatureFlagsContext);
  if (!value) throw new Error('useFeatureFlags 必须在 FeatureFlagsProvider 内使用');
  return value;
}
