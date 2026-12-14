# 菜单生成流水线与扩展说明

## 数据来源

1. menuGroups：分组定义（key、titleKey、icon、order）。
2. routeConfigs：路由与菜单项共用的一份配置（path、titleKey、group、module、permissions、badgeKey、external、hideInMenu、order）。
3. 运行时输入：当前用户权限集（session.permissions）、本组织启用模块（feature-flags 接口）。

## 生成顺序（buildMenu）

1. 跳过 hideInMenu 的细节路由（仍会注册为页面，但不出现在菜单）。
2. 跳过 module 不在启用模块列表中的项。
3. 跳过 permissions 非空且未被完全满足的项。
4. 跳过 group 不存在的项（配置错误时静默忽略，不产生空分组）。
5. 按 group.order、item.order 升序排序。
6. 丢弃 children 为空的分组，输出 MenuGroupNode[]。

## 激活态（findActiveMenuKey）

对候选菜单项路径按长度降序排序，使用 path === base || path.startsWith(base + '/') 判断，
保证 /members/tags/12 命中“会员标签”而不是“会员列表”，/members-archive 不误命中 /members。
外链（external）不参与匹配；查询串、hash、末尾斜杠在归一化时移除。

## 面包屑（buildBreadcrumb）

输出三段：所属分组标题 → 命中的父级菜单项（若当前路由本身是菜单项则省略）→ 当前路由标题。
隐藏路由（如 /members/123/edit）复用父级菜单项作为中间层，面包屑 key 带类型前缀避免与分组 key 冲突。

## 角标轮询（useBadgePolling）

- 菜单生成后收集 badgeKey 去重，作为一次批量请求的 keys 参数。
- 立即执行一次，然后 setInterval 60s；document.visibilityState === 'hidden' 时 clearInterval。
- 监听 visibilitychange：变为 visible 时立即补一次并重启定时器；卸载时清理监听与定时器。
- 请求失败只记录错误信息，不打断菜单渲染，下一轮继续重试。

## 新增菜单项的两种典型场景

| 场景 | 做法 |
| --- | --- |
| 普通菜单页 | routeConfigs 追加一条，配置 group、module、permissions、order |
| 详情/编辑页 | routeConfigs 追加 hideInMenu: true，权限按页面单独配置；激活态自动高亮父级 |

## 已知边界

- 权限模型为“全部满足”（AND），如需“任一满足”可在 hasAllPermissions 外新增策略。
- 菜单不感知数据级权限，仅做菜单可见性；接口仍需后端鉴权。
- 角标为组织级计数，未按用户维度细分。
