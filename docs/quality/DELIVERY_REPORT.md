# 天工脚手架交付报告

## 当前交付范围

交付 NestJS API、Vue Web 管理界面、共享 API 契约、数据库迁移与部署配置。小程序客户端已于 2026-12-10 移除（决策与恢复方式见 ADR-0010，变更已归档于 `openspec/changes/archive/2026-12-10-remove-miniapp-client/`）；服务端保留既有 `miniapp` 认证协议和历史数据。具体能力与验收要求见 `docs/requirements/FUNCTION_MATRIX.md` 和 `docs/requirements/ACCEPTANCE.md`。

## 验证与限制

- 2026-12-10：`pnpm install --frozen-lockfile`、`pnpm lint && pnpm typecheck && pnpm test && pnpm build` 通过。
- 2026-12-10：真实数据库集成测试 79 项通过；浏览器端到端测试 26 项通过（临时使用 5186 端口，测试后恢复配置）。
- 2026-12-10：架构、样式、未使用依赖、产物体积、规格和文档检查通过；依赖审计在高危门槛下通过，仍报告 5 项中危和 1 项低危（`osv-scanner.toml` 逐条裁决，复查日期 2027-03-10）。
- 2026-12-10：全量未提交改动完成一轮工程评审；确认的 10 项问题（含 1 项评审中自查引入的 dependabot 缩进错误）已全部修复并复验，评审后未再改动源码，无需重跑测试。
- GitHub Actions 与分支保护的远端状态需要有权限时核实；本地通过不等于远端通过。
- AI 功能默认关闭；生产启用和写操作需另行评估。
- 生产部署、备份恢复、第三方许可及生产密钥和域名配置需在上线前单独验证。

## 交接

环境、常用命令、已知端口冲突和后续事项见 `docs/BUILD_PLAN.md`。历史验证记录从版本历史和 `openspec/changes/archive/` 查阅。
