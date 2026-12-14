# AC 对应矩阵

运行位置：仓库根目录。所有命令都不依赖后端，mock 接口由 Vite 插件提供。

## AC1 只拥有权限 a 的用户只看到要求权限 a 或无权限要求的菜单项

- 实现：src/workbench/menu/buildMenu.ts（hasAllPermissions / buildMenu 的权限过滤分支）
- 单测：src/workbench/menu/buildMenu.test.ts（describe「AC1 权限过滤」）
- 集成：src/workbench/appShell.test.tsx（describe「AC1 权限过滤在界面上的表现」）
- 复核命令：npx vitest run -t "AC1"

## AC2 子项全部被隐藏的分组不渲染

- 实现：src/workbench/menu/buildMenu.ts（分组内 children 为空则不产出分组节点）
- 单测：src/workbench/menu/buildMenu.test.ts（describe「AC2 子项全部被隐藏的分组不渲染」）
- 集成：src/workbench/appShell.test.tsx（describe「AC2 空分组与角标」）
- 复核命令：npx vitest run -t "AC2"

## AC3 访问 /members/123/edit 时高亮 /members 菜单项

- 实现：src/workbench/menu/active.ts（findActiveMenuKey 最长前缀 + 分段边界）
- 单测：src/workbench/menu/active.test.ts（describe「AC3 激活态」）
- 集成：src/workbench/appShell.test.tsx（describe「AC3 访问 /members/123/edit」）
- 复核命令：npx vitest run -t "AC3"

## AC4 模块开关关闭的模块菜单不显示，直接访问其路由进入 /404

- 实现：src/workbench/featureFlags.tsx、src/App.tsx（RouteGuard）、src/workbench/menu/buildMenu.ts（模块过滤）
- 集成：src/workbench/featureFlags.test.tsx（describe「AC4 模块开关关闭」）
- 复核命令：npx vitest run -t "AC4"

## AC5 页面隐藏时角标轮询暂停

- 实现：src/workbench/badge/useBadgePolling.ts（visibilitychange 监听 + clearInterval）
- 单测：src/workbench/badge/useBadgePolling.test.ts（describe「AC5 页面隐藏时角标轮询暂停」）
- 复核命令：npx vitest run -t "AC5"

## 全量回归

- 类型：npm run typecheck
- 用例：npm run test
- 构建：npm run build
- 一键：npm run verify
. 