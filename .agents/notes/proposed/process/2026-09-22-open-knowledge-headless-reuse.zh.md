# Agent Note: 支持可选插件的无服务知识框架

Status: proposed

[English](2026-09-22-open-knowledge-headless-reuse.md) | 中文

## 问题

Agent 需要可复用的文档结构和可执行检查，以普通文件和 Git 维护有来源依据的知识。分离的初始化与校验系统会重复配置和解析，并使知识约束与现有文档能力相互割裂。

## 提案

下一步整合遵循[固定 MVP 提案](../architecture/2026-10-16-belveth-mvp-integration.zh.md)及其[完整设计](../../../../docs/designs/2026_10_16-01-BelVeth-MVP知识维护设计.md)。Wiki、Notes 和 i18n 采用固定组合；下文的插件装配与 `plugins` 配置继续后置，不是 MVP 要求。这项范围决定保留此处记录的抽取理由与交付证据，不代表已交付工具已经被替代。

[第一阶段抽取设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-01-OpenKnowledge%E7%8B%AC%E7%AB%8BCLI%E6%8A%BD%E5%8F%96%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md")定义初次交付：先抽取 seed、lint、codebase-wiki 及适配后的 Wiki／OKF Skills，再整合现有能力。Pack 使用普通数据，规则使用普通函数，通用插件注册与生命周期后置。配置使用 `content.dir`、`pack` 和可选 `schemas`，额外排除使用 `.belvethignore`，lint 通过 `project-no-mdx` 报告 MDX。下文的插件模型、能力归属和 `plugins` 配置描述后续整合方向，不是第一阶段要求。

按[设计](../../../../docs/records/source-import/designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)从 OpenKnowledge 抽取统一框架，将现有 seed 能力选择性地适配为插件。源码调查、写作、刷新判断和证据审查继续由 Agent 工作流承担。使用原生文件工具和 Git，不依赖项目服务。

在 `packages/repo-seed/` 下使用一个可独立安装的 npm 包交付 `repo-seed init` 和 `repo-seed lint`。可执行名称为 `repo-seed`；仓库继续命名为 `belveth-repo-seed`，包名为 `@belveth/repo-seed`。保留选定的解析与校验库及固定来源基线；[源码与依赖分析](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-source-map.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-source-map.md")记录核对过的上游实现。

插件随 CLI 交付，可以分别提供骨架、方法和检查。框架负责配置、内容范围、扫描、解析和诊断输出，插件负责领域要求。同时支持单文档和多文档检查。Pack 资源用于初始化，lint 消费适用检查，不从模板或 Skill 自然语言推导规则。不引入动态插件市场或另一套公共 JavaScript SDK。

以 `codebase-wiki` 为首个完整领域 Pack。将 Reference、Guide 中有价值的写作要求融入对应页面，Notes 与 Postmortem 保留独立记录职责，i18n 与链接检查作为可选的跨文档能力接入。保留既有事实归属和历史，不因计划建立新框架就复制全部旧脚本或删除仍被消费的实现。

提案中的配置布局使用 `.agents/config/`。已实施的配置和 `.agents/references/okf.md` 共享 OKF 规范见 [CLI 契约](../../../../packages/repo-seed/README.zh.md#configuration-layout)。目录元数据、模板、Pack 专属 Markdown 契约及关联流程保留在内容内部的 `.belveth/` 目录。两个命令共同读取 `.agents/config/config.yml`：`content.dir` 选择纳入管理的知识，`plugins` 映射选择已交付能力及其设置。OKF 是知识文档的框架基础约束，配置与维护资源保持各自格式。

seed 创建缺失资源，保留已有配置、文档、方法和旧 Skill 目录，不安装 Wiki/OKF Skills；固定组合中的共享文档 Skills 按所选检查交付。lint 保持只读，通过退出码 `0`、`1`、`2` 区分完整检查且无诊断、文档问题和未完成执行。范围为空或检查失败不能通过。JSON Schema 表达选定的确定性约束，Markdown 写作契约中的有效要求继续作为作者与审查者的方法。

[模块组合决定](../../implemented/process/2026-09-22-markdown-module-composition.zh.md)仍描述当前已实现系统。本提案调整未来的启用与运行机制，保留事实归属、独立采用和历史保护。[写作契约决定](../../implemented/process/2026-09-16-module-writing-contracts.zh.md)继续提供明确写作方法的理由。此处不宣称后续整合已实施、已完成决定替代或归档。

CLI 位于 `packages/repo-seed/`，原始安装与生成/刷新证据见[首阶段报告](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-acceptance-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-acceptance-20260923/acceptance.md")。[统一 CLI 决定](../../implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)已用固定组合接入文档、Notes 和 i18n；本提案保留为通用插件模型的未来方向，不代表插件接口已交付。

[内置 Pack 文件树设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-02-%E5%86%85%E7%BD%AEPack%E6%96%87%E4%BB%B6%E6%A0%91%E8%A7%A3%E8%80%A6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-02-内置Pack文件树解耦设计.md")将代码中的目录说明、模板和根文档迁为普通 Markdown／YAML 文件，路径直接对应生成内容树。seed 将文件字节复制到 `content.dir` 下，保留已有文件的行为不变。该调整已实施，见[验收记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fpack-tree-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/pack-tree-20260923/acceptance.md")；本地自定义 Pack、升级、模板引擎与 AGENTS.md 入口不在范围内。

[CLI 测试修订设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-04-CLI%E6%B5%8B%E8%AF%95%E6%89%BF%E6%8E%A5%E4%B8%8E%E7%8B%AC%E7%AB%8B%E5%AE%89%E8%A3%85%E9%AA%8C%E6%94%B6%E4%BF%AE%E8%AE%A2%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md")已实施选择性上游案例承接、本地适配测试与可重复 tarball 安装验收。[案例表](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Fupstream-cases.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/upstream-cases.md")区分保留、适配、不适用与本地补充。包内测试先构建；测试专用故障注入贯通到 CLI 退出码，不增加产品开关。完整验收入口将权限用例跳过记为未覆盖，与通过和失败分别报告。见[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fcli-tests-20260923%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/cli-tests-20260923/acceptance.md")。Agent 多 profile 内容质量演练和更广泛的插件提案不属于本次实施。

[静态契约设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_23-05-%E5%85%AC%E5%85%B1%E5%A5%91%E7%BA%A6%E4%B8%8EPack%E9%9D%99%E6%80%81%E8%A7%84%E5%88%99%E8%A7%84%E8%8C%83%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md")以 Markdown 契约和按任务展开的流程取代 Wiki 与 OKF Skill 交付。框架维护项目 `.agents/config/SCHEMA.md`，Pack 维护内容根的 `.belveth/SCHEMA.md` 以及需要的目录契约和关联流程。内容根限定为非根子目录，通过明确指引读取；取消 Skill 安装与 `--skills-dir`，接入时保留宿主已有文件。根 AGENTS 手动接入，seed 自动接入记为 TODO。Markdown 契约继续作为作者和审查者的指令，不是可执行 JSON Schema。[来源映射](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fsource-mapping.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/source-mapping.md")记录逐项迁移要求；[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/acceptance.md")记录当前验证和实际 Agent 演练。

各 Pack 在 `.belveth/entrance-snippet.md` 中维护自己的根指令入口文字。CLI README 链接该归属，Pack 契约在首次接入时指向片段；将领域专属正文集中放在 CLI README 会混杂独立 Pack，并重复其入口契约。seed 按普通资源复制片段，由维护者按配置的内容目录调整链接，再手动合入宿主 AGENTS.md。[入口修订记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fstatic-contracts%2Fentrance-snippet-20260924%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/static-contracts/entrance-snippet-20260924/acceptance.md")记录交付和保护检查；自动合并与双语范围扩展不属于本次修订。

## 考虑过的替代方案

**采用完整 OpenKnowledge 服务：**能够提供协作和实时元数据，但这些能力不属于文件工作流的范围。

**长期保留两套工具链或包装每个 MCP 工具：**重复配置、解析或现有文件与 Git 操作。选择有价值的能力，整合到同一框架。

**围绕 seed 的直接 AST 调用改写所选规则：**解析体系相关，但仍需重新验证 Frontmatter、位置和诊断行为。初期保留上游规则管线，验证后再精简实际重复。

**Reference、Guide 保持并行 Pack，Wiki 承担导航：**适用于已有成熟文档的宿主；新建知识体系采用增强后的 Wiki 页面，并链接既有权威内容。

**每个领域强制自定义 Schema，或立即发布多个运行包：**在没有实际消费者时增加接入或发布工作。先使用 OKF、可选领域约束和单包交付。

## 验收标准

第一阶段按抽取设计验证独立安装、命令行为和真实 Agent 生成／刷新。后续整合验收要求独立宿主在没有服务的情况下完成知识初始化、生成和刷新，保留已编辑文件，执行 OKF 与适用插件检查，并区分结构诊断和语义审查。验证插件范围及单文档、跨文档负例。完整要求由设计维护；[上游实验](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fopen-knowledge%2Fsource-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/open-knowledge/source-review.md")不能证明目标实现成功。

在源码工作区外安装构建产物，先验证资源、依赖、预览行为、配置失败与退出码，再测试 Agent 工作流。插件专属配置及交付集合属于后续整合；第一阶段包交付、许可与真实验收宿主已在验收记录中落实。工具整合由统一 CLI 决定单独记录；通用插件尚未实现。

## 风险

上游 Skills 要求服务专属工具，必须连同参考文件一起适配。未支持的项目检查、缺失 Schema 和插件失败不能被表述为完整验证。迁移中必须明确保留已有双语及冻结历史义务。内容真实性仍需依据证据判断。复制源码前固定交付与来源声明方式；上游与本仓库声明的许可证不同。
