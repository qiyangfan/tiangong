# 当前规格调整

## ADDED Requirements

### Requirement: 契约构建

系统 SHALL 使 Web 与 API 消费同一套版本化 API 契约并通过构建检查。

#### Scenario: 契约构建验收

- **GIVEN** DTO 字段发生不兼容变化
- **WHEN** 运行 typecheck
- **THEN** 报告受影响客户端。

## REMOVED Requirements

### Requirement: 跨端构建

**Reason**: 不再交付微信小程序客户端。

**Migration**: 改为验证 Web 和 API 的共享契约构建。
