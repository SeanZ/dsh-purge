# Web 基线差分

当前跟进上游1.7.24（3153cd6），候选宿主为官方0.2.3-alpha.3；不迁移旧宿主补丁定义或自有设置页入口。

仅保留当前Web实例维护隔离：显式来源不得冲突；文件、备份和状态目录不得通过链接或硬链接写入其他实例；Web不维护桌面CLI或全局启动器。实例定位复用上游instance.js，维护入口执行前检查。

上游已通过patch-state.mjs统一状态分类与逐条证据，本基线退役自有DISPLAY_ATTENTION和显示汇总实现。验证异常不可被算作ready，沿用上游新状态口径，不保留旧返回字段兼容层。

新增文件以Prettier和oxlint检查，修改JavaScript运行node --check；保留上游大文件格式。npm run test:web-baseline覆盖临时两实例文件、冲突目标HTTP入口、生命周期、备份和诊断，不代表真实模型或生产应用验收。

## 0.2.3-alpha.1 运行时适配

complete段在捕获前组合附加内容，覆盖晚挂载与不同服务实例，保留postPrompt；55/72旧规则沿用原生增量机制，状态单列superseded。40的就绪需要运行时证据。已知诊断边界为撤销写盘失败残留true及PID复用，当前决定不修复；不能宣称证据具备完整启动身份校验。真实模块探针与相关回归已验证，不代表真实模型效果。


## 0.2.3-alpha.3 / Purge1.7.24

上游移除权限/沙箱/审批相关补丁及自己的撤回接管，不恢复这些退役功能。Web维护先经过上游owner鉴权，再经过既有实例目标与路径隔离；旧权限补丁恢复逻辑也保留，先核对原始备份再恢复。完整新宿主不复制旧版已应用文件。

保留complete组合与运行时诊断适配，并使boost组合使用独立boost层开关，和普通模式一致。新增双向开关回归；维护HTTP夹具补充owner身份以验证鉴权之后的实例隔离。Web针对性81项（79通过/2跳过）及注入/鉴权60项通过，真实alpha.3 SystemPrompt组合通过。全量复测820项786通过/3失败/31跳过；剩余3项为与上游相同的macOS交接代码及测试，本轮不发布桌面更新。7项夹具已修正：desktop补丁测试显式声明其运行面，未知Web目标应拒绝而非默默返回空列表。这不是全量通过。


实际alpha.3标准包profile验证发现首个owner管理请求503：installWebServer使用webServer子作用域处理请求，但原预热发生在父作用域。现在在实际路由子作用域primeOwnerScope，首次匿名401/owner200均验证；新增异步注入就绪回归，20项owner/实例隔离测试通过。没有降低鉴权或绕过owner判断。

## 0.3.0-alpha.1 / Purge 1.7.26

合并上游 1.7.26（`a4e6c51`），保留 Web 实例维护隔离、complete 组合与路由子作用域 owner 鉴权预热。DSH 0.3.0-alpha.1 将 `Session.deriveMessages()` 从 `@deepseek-ai/dsh-session` 拆分至 `@deepseek-ai/dsh-session-store`，新增 `session-derive` 目标键（优先命中 `dsh-session-store`，旧宿主回退 `dsh-session`）修复 `#58 REWIND_SKIP_DERIVE` 的 `hit_mismatch`，并新增回归测试 `test/session-derive-030.test.mjs`。隔离 0.3.0-alpha.1 离线 `--apply` + 单次启动后实测 56 applied / 0 pending / 0 drifted / 5 superseded，匿名 401 / owner 200 通过。
