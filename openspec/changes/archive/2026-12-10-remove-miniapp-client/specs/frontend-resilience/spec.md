# 当前规格调整

## MODIFIED Requirements

### Requirement: web 全局异常兜底

web 端 SHALL 注册 Vue `app.config.errorHandler`、window `unhandledrejection` 与 `error`
（仅 ErrorEvent）全局监听：任何未捕获异常 SHALL 输出原始堆栈到控制台，并向用户弹出一次性
通用错误提示；短时间内连续异常 SHALL 节流为一条提示，不刷屏。

#### Scenario: 组件异常不白屏

- **GIVEN** 已登录用户在任意页面
- **WHEN** 组件渲染或事件回调抛出未捕获异常
- **THEN** 用户收到一条通用错误提示，页面仍可继续操作，控制台保留原始堆栈。

#### Scenario: 异常风暴节流

- **WHEN** 3 秒窗口内连续发生多次未捕获异常
- **THEN** 用户仅收到一条提示，控制台记录全部异常。

## REMOVED Requirements

### Requirement: miniapp 全局异常兜底

**Reason**: 不再交付小程序客户端。

**Migration**: Web 全局异常处理保持不变。

### Requirement: miniapp 错误链路 requestId 透传

**Reason**: 不再交付小程序客户端。

**Migration**: Web 错误对象继续保留 requestId。
