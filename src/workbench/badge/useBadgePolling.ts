import { useEffect, useRef, useState } from 'react';
import { fetchBadgeCounts } from '../api/workbenchClient';
import type { BadgeCounts } from '../menu/types';

export const BADGE_POLL_INTERVAL_MS = 60_000;

export type BadgeFetcher = (keys: readonly string[], orgId: string) => Promise<BadgeCounts>;

export interface UseBadgePollingOptions {
  keys: readonly string[];
  orgId: string;
  intervalMs?: number;
  fetchCounts?: BadgeFetcher;
  enabled?: boolean;
}

export interface UseBadgePollingResult {
  counts: BadgeCounts;
  error: string | null;
  lastUpdatedAt: number | null;
}

function isDocumentHidden(): boolean {
  if (typeof document === 'undefined') return false;
  return document.visibilityState === 'hidden';
}

/**
 * 角标轮询：
 * - 全量角标 key 合并成一次批量请求；
 * - 默认每 60 秒一次；
 * - document.visibilityState 为 hidden 时清除定时器（暂停），恢复可见时立刻补一次并重启定时器。
 */
export function useBadgePolling({
  keys,
  orgId,
  intervalMs = BADGE_POLL_INTERVAL_MS,
  fetchCounts = fetchBadgeCounts,
  enabled = true,
}: UseBadgePollingOptions): UseBadgePollingResult {
  const [counts, setCounts] = useState<BadgeCounts>({});
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);

  const keysRef = useRef<readonly string[]>(keys);
  keysRef.current = keys;
  const fetchRef = useRef<BadgeFetcher>(fetchCounts);
  fetchRef.current = fetchCounts;
  const orgRef = useRef(orgId);
  orgRef.current = orgId;

  const keySignature = keys.join('|');

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    let cancelled = false;

    const tick = async (): Promise<void> => {
      const currentKeys = keysRef.current;
      if (currentKeys.length === 0) return;
      try {
        const next = await fetchRef.current(currentKeys, orgRef.current);
        if (cancelled) return;
        setCounts(next);
        setError(null);
        setLastUpdatedAt(Date.now());
      } catch (reason: unknown) {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : String(reason));
      }
    };

    const stop = (): void => {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = (immediate: boolean): void => {
      if (timer !== null) return;
      if (immediate) void tick();
      timer = setInterval(() => {
        void tick();
      }, intervalMs);
    };

    const syncWithVisibility = (): void => {
      if (isDocumentHidden()) {
        stop();
        return;
      }
      start(true);
    };

    syncWithVisibility();
    document.addEventListener('visibilitychange', syncWithVisibility);

    return () => {
      cancelled = true;
      stop();
      document.removeEventListener('visibilitychange', syncWithVisibility);
    };
  }, [enabled, intervalMs, keySignature]);

  return { counts, error, lastUpdatedAt };
}
