轻量场景化工厂/部门/小店一体化管理平台（设计基座）

目标：小而精、即开即用、可选配。以统一数据模型 + 模块装配 + 场景模板 + AI 协同为核心。

目录结构
- docs/ 设计理念与流程
- schema/ 数据实体与模块清单
- commands/ 命令面板意图词典（自然语言 → 动作）
- templates/ 场景模板（小店、部门·仓库、工厂·基础）

快速上手（设计期）
1) 阅读 docs/overview.md（愿景与IA）
2) 查看 schema/entities.yaml（统一实体模型）
3) 查看 commands/commands.yaml（命令与槽位）
4) 选择一个 templates/*.json 作为首发场景模板

实现建议（技术栈参考）
- 前端：React/Next.js + Ant Design（Web），PWA/移动优先
- 后端：NestJS/TypeScript 或 Spring Boot/Java（模块化/插件化）
- 数据：PostgreSQL + Redis；分析可选 ClickHouse
- 流程/规则：Camunda/Flowable 或 Temporal；json-rules-engine
- 集成：API Gateway + Webhook + Kafka/RabbitMQ
- AI：NL2Action、预测、异常检测、OCR，向量库 pgvector

扩展机制（模块 Manifest）
- 模块声明：名称、版本、权限点、菜单/路由、实体与迁移、事件订阅、Webhooks、UI 插槽
- 生命周期：install/enable/upgrade/uninstall；onEvent/onCommand 钩子

度量指标（MVP）
- 库存准确率 > 98%，拣选效率 +25%，缺料率 -30%，上线 < 1 天（模板化）

# BFZ-