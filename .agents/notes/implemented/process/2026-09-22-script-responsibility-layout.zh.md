---
type: Decision
title: "脚本职责与接入验收归位"
decision_status: implemented
---

[English](2026-09-22-script-responsibility-layout.md) | 中文

[Legacy 包决定](../architecture/2026-09-23-legacy-package.zh.md)部分替代本记录的源码位置与交付形式条款。这些条款描述源码复制式接入，包交付遵循新归属；独立的职责、追溯与生命周期理由继续有效。

[测试与维护目录决定](2026-11-09-test-and-maintenance-layout.zh.md)维护当前验收命名与维护工具测试归属。独立交付和历史保护义务继续有效。

## 问题

真实仓库检查与独立宿主验收放在一起，无法直观区分检查实际状态的程序和创建测试场景的程序。shared 目录混合 Markdown 语义、仓库发现和单个消费者的测试清理，缺少明确归属。目录调整还可能使文件逃出交付或类型检查，导致宿主接入后缺少依赖。

## 决定

scripts/maintenance 维护模块交付检查与只读退出预检，单元测试位于 tests/maintenance。tests/acceptance/adoption 维护隔离接入和生命周期验收、样例与宿主辅助代码。两者均属于 seed 专用材料，明确不交付；交付材料不能依赖它们，包括符号链接解析后的真实目标。

Markdown 解析与锚点归 foundation/src/formats，配置化文档政策及链接检查归 foundation/src/checks/docs，仓库文件发现归 foundation/src/workspace/files.ts。纯领域测试与 i18n 清理辅助脚本按[测试源码分离决定](2026-11-10-test-source-separation.zh.md)归 tests。Markdown 与仓库运行工具继续随包交付，纯测试辅助材料仅留仓库。调用方按职责直接跨目录导入。即使没有采用记录，共享 Notes 参考也持续可用，链接须有效，不按能力豁免缺失链接，遵循[共享源决定](../architecture/2026-11-12-shared-assets-ownership.zh.md)。

公开命令名、参数、验收结果位置与行为保持不变。源码使用职责目录，不提供旧路径转发包装。受管理范围与类型检查覆盖接入验收目录，验收仍单独执行。文档、双语配对、生命周期移除、干净克隆样例和来源追溯采用相同的文件归属。[完整设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_22-04-%E8%84%9A%E6%9C%AC%E8%81%8C%E8%B4%A3%E5%BD%92%E4%BD%8D%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_22-04-脚本职责归位设计.md")维护迁移映射与执行要求。

本决定仅部分替代[能力维护材料归属](2026-09-21-capability-maintenance-ownership.zh.md)中操作检查与验收共址的安排。根目录清单归属、seed 专用材料不交付、追溯与历史保护义务继续有效。原记录保留独立理由，不满足归档或合并条件。其他活动 Notes 保留原决定并引用当前路径；冻结记录与无关工作保持不变。

## 相关决定

[文档基础决定](../architecture/2026-11-11-document-foundation-refactor.zh.md)明确运行机制的共享 foundation 归属。维护/测试仅留仓库、直接调用、交付和历史保护继续由本决定维护。

## 考虑过的替代方案

**整个目录改名为 tests：** 真实仓库检查器是可直接调用的维护工具，验收则创建独立宿主并断言结果，两者需要分属不同位置。

**shared 改名为 utils 或 common，或将仓库文件放在 scripts 根目录：** 这些选择仍未明确职责。复用关系和文件数量不决定归属。

**宿主文档政策并入 modules.json：**宿主检查需要独立政策，却不接收 seed 清单。共享 Notes 参考使缺链豁免没有必要，增加生成或配置交付机制不能改善此边界。

**建立全局测试辅助层：** 清理工具当前只服务 i18n 测试，放在消费者旁可避免不必要的公共层。

## 后果

源码路径调用方需要更新，公开命令入口保持兼容。职责目录明确代码维护者与宿主交付范围，跨目录消费者直接引用所属实现，不新增共享包装层。配对跟随当前目标路径。[来源引入收束决定](2026-11-09-source-import-closure.zh.md)冻结追溯补丁，同时保留来源身份与历史字节。

遗漏路径会破坏干净克隆、模块移除或交付，即使本地导入能编译，仍需完整宿主验收。此次重构不证明任意外部宿主兼容。

## 验证

活动导入、命令和配置采用当前路径。迁移文件继续受到类型、归属、文档或相关测试检查。隔离宿主验收检查工具交付完整且不依赖 seed 专用材料，退出流程验证内容、业务行为、归属声明与历史保留。

两个 seed 专用目录的直接依赖和符号链接依赖均有负例覆盖，原错误注入、只读预检、冻结历史保护和恢复用例持续约束实现。文档、类型与工具检查、迁移验收、Notes 验收及完整接入和生命周期验收的实际结果与限制由[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fscript-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/script-layout/acceptance.md")维护，过滤后的运行不能替代完整验收证据。
