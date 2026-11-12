---
description: "维护唯一共享规则源，分离宿主配置、Notes 记录与冻结历史。"
---

# 共享资源与宿主归属

[English](2026-11-12-shared-assets-ownership.md) | 中文

## 摘要

平铺包内 assets，将 Notes 指导材料归入 references/notes，本仓库通过两个相对目录软链接读取共享参考和 Skills。宿主配置、实际 Notes 与封存历史继续作为项目自有的实体文件。其他项目仍获得普通文件副本。

- 日期：2026-11-12。
- 状态：已实施；第 0～3 批已通过 PDCA、独立 Fresh Review 与范围验证。
- 基线：5fc0973；本任务开始前工作区干净。
- 决定归属：[共享归属决定](../../.agents/notes/implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)。

## 目录

- [归属](#ownership)
- [读取与安全](#reading-and-safety)
- [迁移](#migration)
- [批次与 PDCA](#batches-and-pdca)
- [验收结果](#verification)
- [验收边界](#acceptance-limits)

<a id="ownership"></a>

## 归属

目标 assets 树包含 references/、skills/、wiki/、repo-seed-config.yml 和资源 README 三件套。references/notes 维护格式、分类、已实现记录维护及归档规则。可执行校验继续归 src/modules/notes。简短 Notes 入口将共享规则绑定到宿主记录树；初始归档状态仅为没有记录或既有封存的新 Notes 宿主创建。已有记录树缺失清单仍报错。

根 .agents 继续是实目录。仅 .agents/references 和 .agents/skills 指向 ../packages/repo-seed/assets/references 与 ../packages/repo-seed/assets/skills。根配置保留实际范围与输入选择；包内配置继续是默认模板。proposed、implemented、rejected 和 archived 记录留在 .agents/notes。全部现有归档文件，包括 AGENTS.md 和 manifest.json，保留路径与字节。

共享规则只有一个可编辑源。根 Notes 入口只含链接和宿主绑定，不再复制整份规则。现有归档指令继续作为历史证据。Wiki 起始树仍交付到 content.dir，不归共享参考目录。

<a id="reading-and-safety"></a>

## 读取与安全

共享源 Markdown 从实际撰写位置解析相对链接；复制安装材料由现有交付转换生成宿主相对链接。本仓库在 docs/i18n 范围及活动文档链接中选择实际共享源路径，使工作树与 cached 检查每组共享配对一次，无须改动通用 Markdown 解析器。复制宿主保留其显式范围。Agent 继续发现原 Skill 名称，按入口指引从共享源的实际位置导航。

仅选定的只读翻译输入允许经过软链接，最终真实路径必须仍位于选定项目内。配置加载与资源写入继续拒绝软链接。项目外目标、悬空链接与循环均失败；init 不得通过共享别名写入。包内源树继续是普通文件，不引入软链接。

<a id="migration"></a>

## 迁移

先盘点采用副本，替换前保留具有实质意义的宿主修改。归一化位置相关链接后比较实际内容，逐项审查其他差异。配置仅重映射搬迁路径，保留宿主设置。保留真实记录、冻结归档字节、许可署名及全部既有配对快照 refs。更新活动入站链接与配对记录；不修复历史出站链接，不改写已保留的原始工程证据。

既有安装宿主升级依赖不会替换采用文件。审查并接入新的 references/notes 规则，更新活动入口及 Skill 链接，保留实际 Notes、配置与归档状态。根软链接是本仓库的开发安排，不是下游宿主的新要求。复制宿主路径另行验收。

<a id="batches-and-pdca"></a>

## 批次与 PDCA

每批定义范围、实施、执行相关检查、接受独立 Fresh Review、处理发现，再仅提交清单内文件。审查发现与验证边界保留在所属决定中；各批均不推送或发布。

| 批次 | 计划与实施 | 检查与提交条件 |
|---|---|---|
| 0 | 记录基线、受保护文件、采用差异及本设计 | 基线文档检查、设计审查、双语确认与范围设计提交 |
| 1 | 将 foundation/ 和 modules/ 平铺为 references/、skills/、notes/、wiki/ 及根默认配置；更新活动引用 | 文档、类型及工具检查；真实包验收；在适用处比较未变的交付资源身份及字节 |
| 2 | 将 Notes 规则迁入 references/notes，精简宿主入口，仅初始化缺失归档状态，更新 Skills 与迁移说明 | Notes 格式、目录与封存回归；单语/双语生命周期及接入验收；冻结历史对照 |
| 3 | 根 references/ 和 skills/ 副本改为相对软链接，适配只读输入与链接处理，更新当前文档与决定 | 未过滤完整 test:all、真实 clone 别名与恢复、复制包验收、无效输入对照、受保护文件与 refs、最终独立审查及提交 |

<a id="verification"></a>

## 验收结果

未过滤 test:all 八项全部通过，包含 161 项 Node 测试、274 项领域测试，零跳过。全部 12 个接入与 66 个生命周期身份与基线一致。Linux 普通 clone、已提交软链接模式、cached 源配对、共享输入读取、拒绝对照及真实复制包安装均通过。受保护文件、原有快照 refs 及实际 Note 路径均保留，详细结果归决定记录。最终文档与 cached 检查覆盖收口记录改动。

<a id="acceptance-limits"></a>

## 验收边界

成功意味着共享材料只有一个实体源，宿主配置保留范围语义、定制值与显式输入选择，冻结历史未变，Skills 可发现且调用限制未变，共享与安装链接有效，共享双语配对受到检查，真实包与 clone 流程通过。负向对照必须拒绝坏链接、失同步配对、项目外读取及通过软链接写入。保留现有接入与生命周期场景身份覆盖。

文件系统发现与元数据检查证明读取入口可访问，不证明真实模型遵从或翻译质量。不包含模型请求、远端 CI、推送或发布。软链接 clone 证据仅报告实际执行平台，不据此推断其他平台。

## 开发备注

无。
