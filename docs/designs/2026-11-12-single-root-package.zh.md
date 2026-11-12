---
description: "将 Repo Seed 收拢到仓库根，保留宿主数据、来源署名与实际交付边界。"
---

# 单一根包

[English](2026-11-12-single-root-package.md) | 中文

## 摘要

仓库直接成为唯一的 @belveth/repo-seed 包。源码、资源、测试、构建设置及来源许可从 packages/repo-seed 迁入根目录。repo-seed 命令与宿主安装目标保持不变。实际 Notes、项目配置与冻结历史留在现有根路径。

- 日期：2026-11-12。
- 状态：已实施；第 0～2 批已完成 PDCA、独立审查及范围检查。
- 基线：9df0c5d；工作区与暂存区干净。
- 归属：[根包决定](../../.agents/notes/implemented/architecture/2026-11-12-single-root-package.zh.md)。

## 目录

- [归属与布局](#ownership)
- [包与安装设置](#package-settings)
- [文档与许可](#documentation-and-licenses)
- [迁移与保护](#migration-and-protection)
- [批次](#batches)
- [验收边界](#acceptance-limits)

<a id="ownership"></a>

## 归属与布局

根目录拥有 src/、assets/、tests/、scripts/maintenance/、docs/、licenses/、build.mjs、tsconfig.json、vitest.config.ts 和 package.json。dist/ 与 .artifacts/ 仍为忽略的生成物目录。根 .agents 继续是宿主实目录，references 和 skills 指向 ../assets/references 与 ../assets/skills。配置与全部实际 Notes 保留根位置。可执行包定位继续使用 src/dist 到父目录的现有关系，不增加发现或回退。

唯一根 package.json 维护依赖、bin、包元数据、脚本及发布白名单。包名、版本、Node 要求与 repo-seed 命令保留现有值。白名单保留 dist、src、assets、许可文本、产品 README 及必要构建元数据，排除项目 AGENTS、docs、scripts、tests、实际 .agents 数据、externals 与验收输出。根项目指令不得成为安装后的工具指令。

<a id="package-settings"></a>

## 包与安装设置

撤掉工作区自依赖、按包过滤的转发及升根后会递归的子包 test:all 委派。需要时以简短本地别名保留现有公开检查名。唯一根 TypeScript 配置覆盖 src、tests、维护脚本及测试运行器配置，并保留维护代码类型错误的负向对照。将锁文件重建为单 importer，尽量保留依赖版本。

pnpm-workspace.yaml 只保留现有 allowBuilds.esbuild 安装政策，移除 packages 列表。不能因文件名保留第二个包。使用独立干净检出的 frozen-lockfile 安装验证固定 pnpm 版本。不新增插件、注册表、运行时别名或替代配置格式。

<a id="documentation-and-licenses"></a>

## 文档与许可

根 README 合并产品安装、命令契约与源码开发说明。保留既有快速接入 YAML、Markdown 配方及 adopt-modules、validation、configuration-layout 等公开锚点。发布 README 的链接必须在交付材料内可达；仓库专用导航以明确的源码检出路径表达，避免安装后出现坏链接。合并子包的源码/测试归属规则时保留根项目专属 AGENTS 指令，并将根 AGENTS 排除发布。

将现有 GPL 产品 LICENSE 迁至根目录。原根 MIT LICENSE 与 licenses/DSH-MIT.txt 字节相同，原根 NOTICE 与 licenses/DSH-NOTICE.txt 字节相同。在 licenses 保留这些原字节，将产品来源 NOTICE 承接到根，仅更新失效的位置说明。搬迁不重授 MIT 来源材料许可，也不改变独立留存的历史包。按内容映射核验许可保留，不要求旧根 LICENSE 路径继续存放 MIT。

<a id="migration-and-protection"></a>

## 迁移与保护

写入前记录状态、暂存区、受保护文件哈希、来源声明、原有快照 refs、实际 Note 路径与交付字节。若出现无关改动则保留，并使用每批固定暂存清单。迁移受跟踪源码时，同步活动导入、链接、配置路径、打包夹具、CI 与只读别名检查。冻结 Notes 及保留的原始工程证据不参与改写。历史 Git 版本、路径、query 与 fragment 引用保留原值。

将 .artifacts 迁到根以保留现有忽略的验收报告。新根安装通过前，将本地依赖与构建输出保留在本任务临时目录，再仅移除被替代缓存。安装宿主的源码链接仍使用 node_modules/@belveth/repo-seed/src；既有宿主保留配置、采用资源、Notes、封存、Git 注册及恢复 refs。源码检出的深路径发生变化，其开发者迁移与下游包安装分别说明。

<a id="batches"></a>

## 批次

每批执行 Plan、Do、Check、Act，接受独立 Fresh Review，处理发现，再仅提交明确范围。不包含推送或发布。

| 批次 | Plan 与 Do | Check 与 Act |
|---|---|---|
| 0 | 记录基线及已批准设计，审查部分替代关系 | 基线文档、双语设计/Note 检查、独立审查及设计提交 |
| 1 | 原子迁移产品至根，合并元数据、README 与来源许可，更新范围、别名、代码及验收路径 | 根安装/构建、文档、类型、Node/领域测试及真实包验收，核对来源声明、宿主数据与安装资源，审查后范围提交 |
| 2 | 收口当前归属记录与开发者迁移说明，完成独立恢复及发布边界验收 | 未过滤 test:all、全部接入/生命周期身份、普通 clone、可信归档历史、包排除及源码/安装阅读检查，最终审查、点名 cached 配对及提交 |

原子实施批次保证每个已提交布局可运行。额外修复留在其所属批次，不为拆分搬迁而保留中间兼容目录。

<a id="acceptance-limits"></a>

## 验收边界

成功意味着仅一个 package.json 和锁文件 importer，没有工作区自依赖，没有对 packages/repo-seed 的活动检出依赖，根别名正确，共享源唯一，宿主设置/实际 Notes/冻结字节及署名保留，真实 tarball 排除仓库自有材料。现有检查身份及负向对照继续覆盖，包括早期准备失败、局部元数据、输入/写入边界、配对恢复及归档伪造。

报告实际执行平台及变更工作树来源。文件系统发现和静态检查不证明真实 Agent 遵从、翻译质量、远端 CI 或未测平台。不包含真实模型请求、推送或发布。

## 开发备注

无。
