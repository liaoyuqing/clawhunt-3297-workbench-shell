export type VisibilityState = 'visible' | 'hidden';

/** jsdom 默认只读 visibilityState，测试用 getter 覆盖并派发 visibilitychange 事件。 */
export function setDocumentVisibility(state: VisibilityState): void {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
  Object.defineProperty(document, 'hidden', {
    configurable: true,
    get: () => state === 'hidden',
  });
}
