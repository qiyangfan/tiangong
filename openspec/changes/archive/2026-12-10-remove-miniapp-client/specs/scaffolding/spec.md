# 当前规格调整

## MODIFIED Requirements

### Requirement: 示范纵向闭环

系统 SHALL 包含通用示例实体 SampleRecord，完整实现 Web CRUD 和 DB 持久化。

#### Scenario: 示范纵向闭环验收

- **GIVEN** Web 新增 SampleRecord
- **WHEN** Web 重新查询
- **THEN** 返回同一条数据库记录。
