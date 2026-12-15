# Web 基线差分

基于上游 1.8.7（e8c867e），目标宿主为官方 `dsh-v0.3.0-rc.2`（`3c8592f541`）。

仅保留当前 Web 实例维护隔离（原 `02a27e4`）：显式来源不得冲突；文件、备份和状态目录不得通过链接或硬链接写入其他实例；Web 不维护桌面 CLI 或全局启动器。实例定位复用上游 `instance.js`，维护入口在执行写入前检查，同时兼容 pnpm 虚拟存储（`.pnpm`）同实例边界与上游并发写锁/空闲会话守卫。

此前为 `0.3.0-alpha.1` 维护的 3 个自有兼容补丁已由上游 1.8.7 原生吸收并正式退役：
- `0.3.0-rc.1`/`0.3.0-rc.2` 宿主锚点适配（上游已内置并通过官方兼容验证）
- `#58 REWIND_SKIP_DERIVE` 迁移至 `derived-session`（上游已内置）
- HTTP 路由子作用域 `primeOwnerScope(host)`（上游已内置）

新增/修改 JavaScript 运行 `node --check`，文档与前端产物以 `npm run check:docs` 与 `npm run check:client` 校验；`npm run test:web-baseline` 覆盖临时两实例文件、冲突目标 HTTP 入口、生命周期、备份和诊断，真实宿主应用与运行态验收需基于本地打包的官方 `0.3.0-rc.2` runtime 执行。
