# 基于通用脚手架创建一个新业务项目

请从现有通用脚手架创建新业务项目。平台通用模块（认证、RBAC、菜单、字典、参数、审计、文件、代码生成等）必须保持稳定与可升级；本次业务功能放到独立领域模块。先用 OpenSpec 提案记录业务需求和验收场景；识别 API 与数据库兼容性，写 ADR（必要时），再生成 Prisma migration、NestJS module、公共 DTO、Web 页面与测试。不得向 platform/core 模块加入客户专有规则。完成后执行真实数据库 integration/e2e 与构建，并更新文档。
