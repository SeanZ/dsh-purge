# Web 基线差分

基于上游 1.9.2（`5195375`），目标宿主为官方 `dsh-v0.4.0-rc.1`（`a27af8b272`）。

仅保留当前 Web 实例维护隔离（原 `02a27e4`）：显式来源不得冲突；文件、备份和状态目录不得通过链接或硬链接写入其他实例；Web 不维护桌面 CLI 或全局启动器。实例定位复用上游 `instance.js`，维护入口在执行写入前检查，同时兼容 pnpm 虚拟存储（`.pnpm`）同实例边界、上游并发写锁/暂停态/空闲会话守卫与个人预设保护。

新增/修改 JavaScript 运行 `node --check`，文档与前端产物以 `npm run check:docs` 与 `npm run check:client` 校验；`npm run test:web-baseline` 覆盖临时两实例文件、冲突目标 HTTP 入口、生命周期、备份和诊断，真实宿主应用与运行态验收需基于本地打包的官方 `0.4.0-rc.1` runtime 执行。
