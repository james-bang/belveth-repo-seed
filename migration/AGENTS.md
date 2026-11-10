# 迁移材料规则

这里保存 seed 已完成来源引入的设计与证据。当前开发从[仓库入口](../README.zh.md)和[项目文档](../docs/README.zh.md)开始；历史材料从[迁移总览](README.zh.md)查找。

- [来源引入收束决定](../.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)定义截止版本与维护边界。files.json、changes.md、upstream/、patches/ 和已登记原始证据冻结保留，普通开发不刷新目标哈希、补丁或差异总账。再次主动引入上游改动时，在独立主题记录该次来源、许可、适配与验收，不解冻旧记录。
- files 与 historicalFiles 均是历史引入记录；target 和 targetHash 描述记录版本，不约束当前实现。原文、补丁和已登记参考文件仍由[历史完整性检查](../scripts/maintenance/README.zh.md#history)校验。清单与输入同时改写不在该检查的证明范围内，由 Git diff 与审查保护。
- 根目录保留规则、总览和跨批次账本。来源引入设计归 designs/，实施及必需验收已完成的设计归 designs/completed/；BelVeth 产品设计归[项目文档](../docs/README.zh.md)。不能仅凭设计的“已验收”状态判定实施完成。
- records/<主题>/ 按来源引入主题相邻保存报告、演练与原始输出，不按文件格式分散。新材料使用简短英文 kebab-case 主题和可区分日期或版本的文件名；新运行不能覆盖旧证据。既有仓库整理主题保留原位，新增普通工程验收归[项目记录](../docs/records/README.zh.md)。
- 原始 JSON、日志、快照、历史补丁及冻结 Notes 保持字节不变。非冻结历史 Markdown 只修复必要导航，保留日期、状态、数字、结论与覆盖边界；历史输出中的旧路径按记录版本理解。
- 迁移设计保留 YYYY_MM_DD-两位序号-主题.md 的中文格式、来源、依据与关联信息。运行结果与设计要求分别记录，不能把旧证据当作当前版本的验证。
- 当前决定理由归根 [Notes](../.agents/notes/README.zh.md)；[维护工具](../scripts/maintenance/README.zh.md)与[接入验收](../packages/cli/tests/adoption/README.zh.md)在各自职责目录维护。日常重跑输出留在忽略的 .artifacts/，需要长期保留的证据按来源引入或普通工程归属选择目录。
- 修改活动导航时同步检查链接、双语与扫描范围。运行 pnpm run test:docs 和 pnpm run verify-migration；工具变动还运行 pnpm run lint、pnpm run test:tools 及受影响的隔离验收。冻结 Notes 继续使用专属封存验证。
