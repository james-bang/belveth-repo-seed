# 迁移材料规则

这里保留来源引入的设计、历史账本和 [Git 留档入口](README.zh.md#archive)。当前开发从[仓库入口](../README.zh.md)与[项目文档](../docs/README.zh.md)开始。

- 原文、适配补丁及验收记录在固定提交 511e68abda0a203c1a57ac2e425d5220eb2a220f 中保留，当前工作区不维护 upstream/、patches/ 或 records/ 副本。[退役决定](../.agents/notes/implemented/process/2026-11-10-migration-evidence-retirement.zh.md)维护存储与检查边界；不改写该提交或 Notes 冻结历史。
- files.json 原样保留为历史账本，target 和 targetHash 描述记录版本，不约束当前源码。changes.md 只修必要导航，保留原有结论；来源许可与署名继续随交付保留。
- 来源设计留在 designs/；实施及必需验收已完成的设计归 designs/completed/。保留日期、状态、原文与覆盖边界，只修必要导航。设计批准不代表实施或验收完成，具体遗留范围见[迁移总览](README.zh.md#design-status)。
- 指向退役材料的活动 Markdown 引用使用留档入口，并保留固定提交、原仓库路径及原锚点。读取或导出历史材料按入口执行，日常开发不重建这三棵目录。
- 新的普通工程验收归[项目记录](../docs/records/README.zh.md)，日常输出归忽略的 .artifacts 目录。再次主动引入上游改动时单独记录来源版本、许可、适配与实际验收，不刷新旧账本。
- 文档改动运行 pnpm run test:docs；工具改动还运行 pnpm run lint、pnpm run test:tools 及相关验收。整仓验收验证普通 clone 可读取留档。Notes 保留当前独立封存校验与可信基线要求。
