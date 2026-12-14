import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setDocumentVisibility } from '../../test/visibility';
import type { BadgeCounts } from '../menu/types';
import { BADGE_POLL_INTERVAL_MS, useBadgePolling } from './useBadgePolling';

const KEYS = ['members.pending', 'opportunities.followup'];

function createFetcher() {
  return vi.fn(async (keys: readonly string[]): Promise<BadgeCounts> => {
    const counts: BadgeCounts = {};
    for (const key of keys) counts[key] = key === 'members.pending' ? 12 : 0;
    return counts;
  });
}

async function flush(ms = 0): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

describe('AC5 页面隐藏时角标轮询暂停', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('每 60 秒批量请求一次，一次请求包含全部角标 key', async () => {
    const fetchCounts = createFetcher();
    const { result } = renderHook(() =>
      useBadgePolling({ keys: KEYS, orgId: 'org-demo-001', fetchCounts }),
    );

    await flush(0);
    expect(fetchCounts).toHaveBeenCalledTimes(1);
    expect(fetchCounts.mock.calls[0][0]).toEqual(KEYS);
    expect(result.current.counts['members.pending']).toBe(12);
    expect(BADGE_POLL_INTERVAL_MS).toBe(60000);

    await flush(BADGE_POLL_INTERVAL_MS - 1);
    expect(fetchCounts).toHaveBeenCalledTimes(1);

    await flush(1);
    expect(fetchCounts).toHaveBeenCalledTimes(2);
  });

  it('页面隐藏时暂停轮询，恢复可见时立即补一次并继续', async () => {
    const fetchCounts = createFetcher();
    const { result } = renderHook(() =>
      useBadgePolling({ keys: KEYS, orgId: 'org-demo-001', fetchCounts }),
    );

    await flush(0);
    expect(fetchCounts).toHaveBeenCalledTimes(1);

    act(() => {
      setDocumentVisibility('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await flush(BADGE_POLL_INTERVAL_MS * 3);
    expect(fetchCounts).toHaveBeenCalledTimes(1);
    expect(document.visibilityState).toBe('hidden');

    act(() => {
      setDocumentVisibility('visible');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await flush(0);
    expect(fetchCounts).toHaveBeenCalledTimes(2);

    await flush(BADGE_POLL_INTERVAL_MS);
    expect(fetchCounts).toHaveBeenCalledTimes(3);
    expect(result.current.error).toBeNull();
  });

  it('挂载时页面已隐藏则不请求，切回可见才发起', async () => {
    setDocumentVisibility('hidden');
    const fetchCounts = createFetcher();
    renderHook(() => useBadgePolling({ keys: KEYS, orgId: 'org-demo-001', fetchCounts }));

    await flush(BADGE_POLL_INTERVAL_MS * 2);
    expect(fetchCounts).not.toHaveBeenCalled();

    act(() => {
      setDocumentVisibility('visible');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await flush(0);
    expect(fetchCounts).toHaveBeenCalledTimes(1);
  });

  it('没有角标 key 时不发请求', async () => {
    const fetchCounts = createFetcher();
    renderHook(() => useBadgePolling({ keys: [], orgId: 'org-demo-001', fetchCounts }));
    await flush(BADGE_POLL_INTERVAL_MS * 2);
    expect(fetchCounts).not.toHaveBeenCalled();
  });

  it('请求失败记录错误，下一次轮询继续重试', async () => {
    const fetchCounts = vi.fn<(keys: readonly string[]) => Promise<BadgeCounts>>(async () => {
      throw new Error('角标接口不可用');
    });
    const { result } = renderHook(() =>
      useBadgePolling({ keys: KEYS, orgId: 'org-demo-001', fetchCounts }),
    );
    await flush(0);
    expect(result.current.error).toContain('角标接口不可用');

    fetchCounts.mockImplementation(async (keys: readonly string[]) => {
      const counts: BadgeCounts = {};
      for (const key of keys) counts[key] = 1;
      return counts;
    });
    await flush(BADGE_POLL_INTERVAL_MS);
    expect(fetchCounts).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.counts['members.pending']).toBe(1);
  });

  it('卸载后不再轮询', async () => {
    const fetchCounts = createFetcher();
    const { unmount } = renderHook(() =>
      useBadgePolling({ keys: KEYS, orgId: 'org-demo-001', fetchCounts }),
    );
    await flush(0);
    expect(fetchCounts).toHaveBeenCalledTimes(1);
    unmount();
    await flush(BADGE_POLL_INTERVAL_MS * 3);
    expect(fetchCounts).toHaveBeenCalledTimes(1);
  });
});
