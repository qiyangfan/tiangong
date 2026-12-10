# 天工建设与交接

## 当前范围

天工是业务无关的管理后台脚手架，交付 NestJS API、Vue 管理界面和共享契约。技术栈、边界和质量要求分别见 `docs/adr/`、`CONSTITUTION.md`、`AGENTS.md` 与 `docs/requirements/FUNCTION_MATRIX.md`。

微信小程序客户端已移除（2026-12-10，变更 `remove-miniapp-client` 已归档于 `openspec/changes/archive/`，决策见 `docs/adr/0010-remove-miniapp-client.md`）；服务端保留既有 `miniapp` 认证协议及历史数据。如需恢复小程序，从版本历史找回 `apps/miniapp` 与配套工程配置后重新验证。API 更新使用 PUT，保留原有部分合并语义。

`openspec/specs/` 现有 10 个能力基线（含新增 `supported-clients`），改动平台行为先改对应基线或走变更流程。

## 环境与常用入口

- Node 和 pnpm 版本见 `mise.toml`、`package.json`；安装用 `pnpm install --frozen-lockfile`。
- 本地 PostgreSQL 18 使用 `~/workspace/env` 共享栈，端口 5432；`deploy/compose.dev.yaml` 提供端口 5433 的回退环境。测试与开发数据库使用独立库。
- `pnpm dev:api`、`pnpm dev:web` 启动开发服务；数据库配置与管理员初始密码从 `apps/api/.env` 读取。
- `pnpm gen:crud <name>` 生成 CRUD 骨架；已有文件不会被覆盖。
- Web 样式规范见 `docs/architecture/UI_STYLEGUIDE.md`；API 契约见 `docs/architecture/API_CONTRACT.md`。
- `packages/contracts` 构建产物是类型检查和测试的前提；根脚本会先构建该包。
- 浏览器端到端测试固定使用端口 5174/3001；若 5174 被其他项目占用，测试会误连该项目服务——临时改 `apps/e2e/src/env.ts` 与 `apps/e2e/playwright.config.ts` 的端口跑完即恢复。

## 质量检查

最低检查为 `pnpm lint && pnpm typecheck && pnpm test && pnpm build`。真实数据库集成测试使用 `pnpm --filter @tiangong/api test:integration`，浏览器测试使用 `pnpm test:e2e`。完整检查还包括 `pnpm spec:validate`、`pnpm schema:validate`、`pnpm schema:drift`（需影子库）、`pnpm lint:arch`、`pnpm lint:style`、`pnpm lint:md`、`pnpm dup:check`、`pnpm lint:dead`、`pnpm format:check`、`pnpm size:check`、`pnpm audit:deps`、`pnpm license:check`、`pnpm sbom:generate`、`pnpm docs:links`；数据库迁移、容器和发布前验证按 `AGENTS.md` 与 `docs/quality/CI_PLAN.md` 执行。

## 后续事项

- GitHub Actions 和分支保护的远端状态需要有权限时核实；不要把本地结果当作远端检查结果。
- 按需补充用户重置密码、启停和权限管理的集成与浏览器测试。
- 上线前完成第三方许可核对、数据库备份恢复演练和生产环境配置演练。
- AI 能力默认关闭；生产启用和写操作须另行评估。
- 依赖审计存在 5 项中危、1 项低危残留（`osv-scanner.toml` 有逐条裁决与复查日期），到期复查。
