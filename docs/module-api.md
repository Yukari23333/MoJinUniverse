# 模块注册接口 v1（试验）

仅供可信、经发布清单校验的同仓库模块使用。`module-hub` 必须在扩展模块之前启动；远程版在 `data/runtime.json` 中按依赖顺序列出模块，内嵌版须为新模块提供独立脚本配置。注册器不提供沙箱或代码权限隔离，不允许从玩家输入直接执行代码。

```js
const hub = window.parent.__MOJIN_MODULE_HUB__;
const unregister = hub.registry.register({
  id: 'example', title: '示例', optional: true,
  depends: ['reading-tools'],
  start(scope) {
    scope.panel('status', {
      title: '示例面板', surface: 'status',
      read: () => ({rows: [['模式', '只读']], actions: []})
    });
    scope.listen(window.parent, 'example-event', () => {});
    // scope.defer(() => resource.dispose());
    // scope.timeout(scope.guard(callback), 500);
    // 异步回调完成后必须检查 scope.isCurrent()，并遵守 scope.signal。
  }
});
window.addEventListener('pagehide', unregister, {once:true});
```

- `id` 和服务/面板标识为小写 ASCII 字母起始、字母数字连字符（最多64字符）；不可重复。
- `depends` 仅允许已注册的模块，防止循环；`start` 必须同步，可返回清理函数。失败隔离、依赖未启动则等待。
- `scope.provide(name, value)` 与 `scope.service(id, name)` 提供声明依赖的命名空间服务；不要把可跨聊天修改状态的裸引用暴露为服务。
- `scope.panel(name, {title, surface, read})` 注册声明式文本面板，`surface` 可为 `opening`、`status` 或 `both`；`read` 返回 `rows`（键值文本数组）和可选 `actions`（`{label,run}`）。面板不是任意 HTML 插槽。`scope.invalidate()` 通知已打开的功能模块窗口刷新。
- `scope.listen`、`scope.timeout`、`scope.defer` 注册资源清理；`scope.guard` 和 `scope.signal` 用于旧作用域防护。异步工作自行遵守取消契约；注册器不能强制阻止未遵守契约的代码。
- `registry.enable(id, bool)` 仅允许 `optional:true` 模块；停用按依赖逆序清理，重新启用按注册顺序启动；返回的 `unregister()` 删除模块及其依赖者。启停状态暂不持久化。
- 当前作用域为本卡当前聊天，切换聊天时清理并重新初始化；历史快照仍只读。核心模块现有生命周期继续由原模块自己维护，未强制迁移。
- 新的 MVU 字段、开局步骤、正文标签、世界书条目均须经过专项兼容设计与构建，不可用本注册接口绕开现有校验。当前尚无这些通用扩展点。
