import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { BADGE_COUNTS_PATH, FEATURE_FLAGS_PATH } from '../workbench/api/workbenchClient';
import { FIXTURE_UPDATED_AT, resolveBadgeCounts, resolveFeatureFlags } from './fixtures';

type Next = () => void;
type Middleware = (req: IncomingMessage, res: ServerResponse, next: Next) => void;

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

/**
 * 开发态/预览态 mock 接口：GET /api/workbench/feature-flags 与 GET /api/workbench/badges。
 * 生产接入时由后端实现同名接口，前端保留 client 的请求路径与响应结构即可。
 */
function createMockMiddleware(): Middleware {
  return (req, res, next) => {
    if (!req.url || req.method !== 'GET') {
      next();
      return;
    }
    const url = new URL(req.url, 'http://workbench.mock');
    if (url.pathname === FEATURE_FLAGS_PATH) {
      const orgId = url.searchParams.get('org_id') ?? '';
      sendJson(res, 200, resolveFeatureFlags(orgId));
      return;
    }
    if (url.pathname === BADGE_COUNTS_PATH) {
      const orgId = url.searchParams.get('org_id') ?? '';
      const keys = (url.searchParams.get('keys') ?? '').split(',').filter(Boolean);
      sendJson(res, 200, {
        orgId,
        counts: resolveBadgeCounts(orgId, keys),
        fetchedAt: FIXTURE_UPDATED_AT,
      });
      return;
    }
    next();
  };
}

export function workbenchMockPlugin(): Plugin {
  const middleware = createMockMiddleware();
  return {
    name: 'workbench-mock-api',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
