# Agent Note: 共享文档基础

Status: implemented

[English](2026-11-11-document-foundation-refactor.md) | 中文

## 问题

将可复用格式耦合于 Wiki、将解析与项目政策混在一起，会遮蔽依赖方向。将 i18n 视作上层领域，也遮蔽了它按配置路径服务 Wiki、Notes 和项目文档的关系。重复的 blob 哈希与消费者持有的资源机制，使抽取容易改变解析、安装路径及持久格式。

## 决定

[重构设计](../../../../docs/designs/2026-11-11-document-foundation-refactor.zh.md)定义同包内的 foundation 与产品模块。foundation 维护 Markdown、YAML、Schema、OKF、i18n、配置化文档检查、Skills 元数据、配置加载、资源交付、仓库访问及诊断。Wiki 和 Notes 归 `modules/wiki/` 与 `modules/notes/`，保留自身领域规则。宿主配置提供实际范围和政策值，合入 `.agents/repo-seed-config.yml` 的既有根字段及 `docs`、`i18n` 分区；共享文件归 foundation，各能力校验自身分区，接入/退出保留其他分区。

配置化 i18n 入口直接通过基础层加载输入，不再单设 operations 转发。CLI 解析参数、提供包路径、组合选定普通函数并呈现结果。基础执行器独立执行调用方提供的函数，不导入模块。模块专有资源计划保留自身归属，通用文件适配与初始化归基础层。普通函数足以表达依赖，无须插件注册、服务容器或通用工具目录。导入能力不自动执行检查，也不写文件、Git refs 或配置。普通检查保留宿主正文、索引、refs 和 Git 配置；显式 init、confirm、apply、merge、seal 保留各自约定写入范围及可信归档基线。

保留两种现用 Markdown 解析语义、严格 i18n sidecar、Note 格式和冻结历史行为。依赖共享基础不要求每份文档符合 OKF。已声明配置迁移以外的宿主位置、运行样例正文和公开 CLI 行为保持稳定。源码树只保留 foundation、modules、CLI 及包定位锚点，撤掉旧根 i18n、Wiki、Notes、checks、Skills 和 operations 实现；模块说明/样例随代码归属，shell launcher 随 i18n 能力归 `src/foundation/i18n/merge-translation-pairing-driver.sh`，不另设包级 bin 目录。受影响的资源链接/记录和已安装 Git 注册需要显式迁移，初始化不得静默改写宿主配置。配置由唯一模板/写入点维护，四份退役输入按显式格式迁移承接，不回退旧清单；文档 sidecar 和冻结账本仍是独立数据。

本决定部分替代 [Wiki 运行时归属](2026-11-10-wiki-runtime-ownership.zh.md)与[脚本职责](../process/2026-09-22-script-responsibility-layout.zh.md)的位置条款。其编排、来源、诊断、直接调用、测试仅留仓库及宿主保护理由继续活动。[统一 CLI](2026-11-09-unified-knowledge-cli.zh.md)与[测试维护](../testing/2026-11-10-test-maintenance-scope.zh.md)的义务继续适用。[MVP 提案](../../proposed/architecture/2026-10-16-belveth-mvp-integration.zh.md)继续维护实质 Wiki 和维护索引验收，其分层及 i18n 归属条款由本决定承接；插件提案继续后置。[Notes/i18n 独立性决定](../process/2026-09-22-notes-i18n-decoupling.zh.md)继续拥有单语 Notes、显式双语退出/重新采用及冻结历史保护。进入基础层使双语维护可复用，不使其变成必选；聚合检查选择不定义或取消内容范围。配置位置与独立文件条款部分替代[领域清单决定](2026-11-09-domain-manifest-layout.zh.md)及[协作配置决定](2026-11-10-agent-collaboration-config.zh.md)。其显式迁移、宿主归属与冻结历史理由继续活动，两份记录均不归档或删除。没有完整替代、归档、删除或拒绝任何既有 Note。

已实施的 [Foundation 领域边界](2026-11-11-foundation-domain-boundaries.zh.md)细化内部归属与依赖。本决定继续拥有已交付的配置、解析、宿主保护与交付保证。

[共享 i18n 资源决定](2026-11-11-i18n-resource-ownership.zh.md)细化材料位置及配置选定的术语/模板，不替代本决定的基础保证。

## 考虑过的替代方案

**继续按当前直接消费者归属：**减少路径变化，但让可复用格式从属于 Wiki，机制与维护政策继续混杂。

**拆独立包、建立插件协议或统一文档对象：**增加当前消费者没有要求的公共契约与耦合。一个包内的明确导入即可表达所需依赖。

**抽取时统一解析器或让所有文档迁入 OKF：**改变 Frontmatter、链接、i18n 结构或 Note 格式，使位置与行为回归难以区分。这些变更需要独立设计与证据。

**将 i18n 保留为上层领域或在各领域分别启用：**遮蔽共享协议且可能重复检查。保持一份配置双语范围，由固定 CLI 组合调用基础层，每组配对只检查一次。

**让 assets 镜像 foundation 布局：**现有静态资源树已有独立归属和直接映射，却因此改变交付给宿主的路径。

## 验证

以下结果记录该次 foundation 重构。当前文档交付及缩减后的接入矩阵遵循[套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)。

未过滤的[完整验收](../../../../packages/repo-seed/tests/acceptance/all.mjs)八项命令全部通过，包含全部 26 组接入和 74 个生命周期场景，工具用例无跳过。依赖测试约束向内的运行时/类型导入与无环图；解析测试保留 GFM 与 OKF Frontmatter 的两种语义。CLI 回归覆盖问题诊断、部分覆盖、独立失败聚合和资源写入失败。

配置测试与真实 Git 探针区分工作区、stage-0 和未合并索引，拒绝四项退役输入，只读操作保留索引与 refs。根配置转换保留每个配置值及其顺序。真实安装包逐字节核对源码和资源；launcher 新安装和基线升级验证显式注册及运行时不可用冲突。共享分区退出/重新采用、局部 lint 的全局归档保护保留正例与有效负对照。

冻结 Notes、许可署名、八份运行样例、golden 输出及全部 1005 个既有配对快照 refs 保留基线字节或对象身份。这些检查证明已测本地平台的软件行为，不证明翻译质量、远程 CI、发布、其他平台或完整 Wiki/MVP 验收。

## 后果

替换解析器、放宽 YAML、改变源码/bundle 定位或遗漏动态路径，都可能在 TypeScript 导入合法的情况下改变行为。内部源码路径可能有未知外部消费者；兼容范围覆盖公开 CLI 与持久格式；已说明的源码/launcher 迁移需要宿主升级步骤，不以永久旧目录或通用库 API 承诺替代。保留解析差异以约束行为风险，显式路径迁移保持最终归属清楚，并要求对应安装证据。
