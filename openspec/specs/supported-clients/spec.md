# 客户端支持范围

## Purpose

定义管理后台客户端和服务端的交付范围，以及不再交付小程序客户端后对既有认证接口与历史数据的兼容要求。

## Requirements

### Requirement: 管理客户端交付范围

平台 SHALL 交付 Web 管理客户端和服务端，MUST NOT 要求构建微信小程序客户端作为交付条件。

#### Scenario: 构建平台

- **WHEN** 执行仓库构建和检查
- **THEN** 不依赖小程序客户端或其构建产物。

### Requirement: 既有认证接口兼容

平台 SHALL 保留现有 `miniapp` 客户端类型的认证接口和历史数据。

#### Scenario: 既有客户端认证

- **GIVEN** 按既有契约接入的客户端
- **WHEN** 使用 `miniapp` 客户端类型认证
- **THEN** 服务端继续遵循原有认证契约。
