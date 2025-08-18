设计总览（Notion 风格的“小而精”）

设计目标
- 小而精、即开即用、场景装配
- 统一数据模型、统一交互范式（命令面板 + 多视图）
- 渐进式复杂度：默认露3个关键动作，其余按需展开
- AI 内嵌：自然语言→动作、预测与异常、OCR/RPA

信息架构（IA）
- 左侧：场景与数据库（收藏/最近）
- 顶部：搜索/命令面板（Cmd/Ctrl+K，支持“/”唤起动作）
- 中间：数据库主视图（表格为默认，可切换看板/日历/甘特）
- 右侧：属性侧栏/活动流（行内编辑，少弹窗）
- 收件箱：待办审批、异常告警、AI 建议

统一实体模型（节选）
- 主数据：`Item`、`Vendor`、`Customer`、`Location`
- 库存：`StockLot`
- 交易：`PurchaseOrder`、`GoodsReceipt`、`SalesOrder`、`Shipment`、`Transfer`、`StockCount`
- 生产：`WorkOrder`、`Operation`、`Inspection`
- 组织：`Department`、`User`
详见 `schema/entities.yaml`。

多视图与关系/Rollup
- 任一实体支持：表格/看板/日历/甘特/图库
- 保存筛选/排序为“视图”，用于导航与分享
- 关系字段（relation）+ 汇总（rollup）：如 `PO → GRN → StockLot` 自动汇总来货与差异

命令面板（NL2Action）
- 示例：
  - “收一下A料3箱到A01” → `create_goods_receipt`
  - “把B料10件从收货区移到B02” → `create_transfer`
  - “生产100件C料” → `create_work_order`
- 意图与槽位定义见 `commands/commands.yaml`

一屏完成（三个关键流程）
1) 一屏收货：扫码 → 匹配PO → 上架建议 → 拍照/OCR → 质检状态 → 完成；异常自动流转
2) 一屏盘点：任务/分区 → 扫码计数 → 差异对账 → 调整单 → 审批（可选）
3) 一屏报工：选工序 → 投料扫码 → 计时 → 良/不良 → 自动回冲/产出入库

场景模板（开箱即用）
- 小店/门店：`templates/shop.min.json`
- 部门·仓库：`templates/warehouse.min.json`
- 工厂·基础：`templates/factory.basic.min.json`

模块装配与扩展
- 模块 Manifest 规范：`schema/module_manifest.schema.json`
- 权限点、路由、实体迁移、事件订阅、Webhooks、UI 插槽、生命周期钩子

AI 嵌入点
- 自然语言创建单据
- 预测/优化：补货、缺料、临期、库位/波次、排程
- 视觉/OCR 与异常治理（账实差、质量不良 → 8D草稿）

MVP 衡量
- 库存准确率 > 98%
- 拣选效率 +25%
- 缺料率 -30%
- 模板化上线 ≤ 1 天

下一步（建议）
- 补充示例数据与默认列配置
- 定义角色权限（仓管/采购/质检/线长/店员）
- 设计移动/PDA关键页面（扫码优先、离线缓存）
- 事件字典与自动化规则库（补货、临期、异常）

设计总览（Notion 风格的“小而精”）

设计目标
- 小而精、即开即用、场景装配
- 统一数据模型、统一交互范式（命令面板 + 多视图）
- 渐进式复杂度：默认露3个关键动作，其余按需展开
- AI 内嵌：自然语言→动作、预测与异常、OCR/RPA

信息架构（IA）
- 左侧：场景与数据库（收藏/最近）
- 顶部：搜索/命令面板（Cmd/Ctrl+K，支持“/”唤起动作）
- 中间：数据库主视图（表格为默认，可切换看板/日历/甘特）
- 右侧：属性侧栏/活动流（行内编辑，少弹窗）
- 收件箱：待办审批、异常告警、AI 建议

统一实体模型（节选）
- 主数据：`Item`、`Vendor`、`Customer`、`Location`
- 库存：`StockLot`
- 交易：`PurchaseOrder`、`GoodsReceipt`、`SalesOrder`、`Shipment`、`Transfer`、`StockCount`
- 生产：`WorkOrder`、`Operation`、`Inspection`
- 组织：`Department`、`User`
详见 `schema/entities.yaml`。

多视图与关系/Rollup
- 任一实体支持：表格/看板/日历/甘特/图库
- 保存筛选/排序为“视图”，用于导航与分享
- 关系字段（relation）+ 汇总（rollup）：如 `PO → GRN → StockLot` 自动汇总来货与差异

命令面板（NL2Action）
- 示例：
  - “收一下A料3箱到A01” → `create_goods_receipt`
  - “把B料10件从收货区移到B02” → `create_transfer`
  - “生产100件C料” → `create_work_order`
- 意图与槽位定义见 `commands/commands.yaml`

一屏完成（三个关键流程）
1) 一屏收货：扫码 → 匹配PO → 上架建议 → 拍照/OCR → 质检状态 → 完成；异常自动流转
2) 一屏盘点：任务/分区 → 扫码计数 → 差异对账 → 调整单 → 审批（可选）
3) 一屏报工：选工序 → 投料扫码 → 计时 → 良/不良 → 自动回冲/产出入库

场景模板（开箱即用）
- 小店/门店：`templates/shop.min.json`
- 部门·仓库：`templates/warehouse.min.json`
- 工厂·基础：`templates/factory.basic.min.json`

模块装配与扩展
- 模块 Manifest 规范：`schema/module_manifest.schema.json`
- 权限点、路由、实体迁移、事件订阅、Webhooks、UI 插槽、生命周期钩子

AI 嵌入点
- 自然语言创建单据
- 预测/优化：补货、缺料、临期、库位/波次、排程
- 视觉/OCR 与异常治理（账实差、质量不良 → 8D草稿）

MVP 衡量
- 库存准确率 > 98%
- 拣选效率 +25%
- 缺料率 -30%
- 模板化上线 ≤ 1 天

下一步（建议）
- 补充示例数据与默认列配置
- 定义角色权限（仓管/采购/质检/线长/店员）
- 设计移动/PDA关键页面（扫码优先、离线缓存）
- 事件字典与自动化规则库（补货、临期、异常）

