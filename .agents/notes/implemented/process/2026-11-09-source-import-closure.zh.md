---
type: Decision
title: "收束持续的来源引入维护"
decision_status: implemented
---

[English](2026-11-09-source-import-closure.md) | 中文

[证据退役决定](2026-11-10-migration-evidence-retirement.zh.md)维护当前 Git 留档及工作区证据检查退役。本记录保留来源截止、目标哈希登记结束及署名义务。

## 问题

普通 CLI（命令行界面）修改需要在目标哈希、适配补丁和迁移日志中重复描述同一变化，使当前开发受已完成的引入过程约束。历史原文和署名仍需保留；若随目标哈希义务一起撤掉其检查，又会丢失有用的保护。

## 决定

DSH 与 CLI/OpenKnowledge 的来源引入维护截止于仓库提交 `75d41bdd9ea96f52df44b0ffdcf201880cb503a4`。收束时冻结了[账本](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Ffiles.json#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/files.json")、[适配总账](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fchanges.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/changes.md")、来源原文与补丁；其原始字节保留在 [Git 留档](../../../../docs/records/source-import/README.zh.md#archive)中。现有 files 与 historicalFiles 两份列表均描述已登记引入；历史目标路径和哈希不约束当前实现。后续变化由 Git、活动 Notes 和测试维护。

收束时建立工作区原文、补丁和登记参考文件的哈希校验，拒绝缺失或变化的字节，不刷新证据。退役决定将该工作区存储与检查改为固定 Git 查阅。账本和输入同时修改仍由 Git diff 与审查保护。当前源码演进无需刷新追溯；来源许可、NOTICE 与署名继续随交付保留。

日常文档聚合检查当前文档和交付资源。完整自检保留资源和 Notes 检查，历史证据通过 Git 留档读取。维护代码归 scripts/maintenance。[来源历史决定](2026-11-10-source-import-documentation-home.zh.md)维护 docs/records/source-import 文档入口及账本、已完成设计的 Git 留档归属。当前项目文档归 docs，设计提案与决定理由的归属遵循[项目文档决定](2026-11-09-project-documentation-ownership.zh.md)。

本地上游参考检出归根 externals，由父仓库 Git 忽略，并排除在本项目双语范围之外。各检出保留自己的 Git 历史与来源声明。这些工作参考不改变已采用实现，也不替代固定的引入证据。

再次主动引入上游改动时，在独立标识的主题记录来源版本、许可、适配范围与实际验收，不重新打开或改写冻结账本。本政策结束常规登记，不限制未来引入改动，也不免除署名义务。

本决定部分替代 [Legacy 包](../architecture/2026-09-23-legacy-package.zh.md)、[维护归属](2026-09-21-capability-maintenance-ownership.zh.md)、[迁移整理](2026-09-17-migration-material-organization.zh.md)、[脚本职责](2026-09-22-script-responsibility-layout.zh.md)及[测试归位](2026-11-09-test-and-maintenance-layout.zh.md)中的追溯维护条款。其独立安装、宿主归属、安全退出、主题归集、直接导入与历史保留理由仍指导后续修改，继续保持活动；没有 Note 满足归档或删除条件。[项目文档决定](2026-11-09-project-documentation-ownership.zh.md)继续维护独立的归属与输入选择理由。

## 曾考虑的替代方案

**继续刷新精确补丁与目标哈希：**保留来源与当前代码的比较，但与 Git 重复，在没有持续同步上游要求时，仍让日常开发维护已完成的引入过程。

**删除账本、原文、补丁或证据检查：**减少文件，却丢失署名细节与历史材料意外损坏的检测。选择冻结并校验保留输入。

**把当前目标校验放到独立命令：**移除日常调用，却保留后续每次源码修改都会失配的维护契约。历史目标哈希仅保留为观察记录。

## 后果

当前变化只有一份实现历史。本项目放弃持续再生成的上游到当前版本差异补丁，需要比较时使用固定来源快照与 Git 历史。哈希校验只证明登记字节一致，不证明许可合规、语义保真或抵御账本与输入的协同改写。[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fsource-import-closure%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/source-import-closure/acceptance.md")维护 PDCA、独立审查及验证边界。冻结 Notes 保留专属保护。
