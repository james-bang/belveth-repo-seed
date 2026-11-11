# Agent Note: 稳定的最小能力组合接入

Status: implemented

[English](2026-09-18-minimal-capability-adoption.md) | 中文

## Problem

[文档套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)替代本记录中 Reference、Guide、Testing 和 Postmortem 的交付条款。这些条款描述原有组合；独立规则归属、宿主事实保留、显式采用及安全退出的理由仍适用于保留能力。

[Markdown 组合决定](2026-09-22-markdown-module-composition.zh.md)部分替代本记录的模块分类、skills 归属与接入入口。独立要求与历史证据仍在其记录范围内有效。

接入样例若为每个宿主删除缺失模块的义务或改写稳定指令，就不能证明能力可复用。公共文档强制双语方法，也会阻止单语项目仅选择 Guide。

## Decision

可复用规则和模板由 [CLI 资源源树](../../../../packages/repo-seed/assets)维护，宿主声明实际采用范围、事实、检查与保留历史。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)维护固定交付和有限检查选择；[资源验证与退出预检](../../../../scripts/maintenance/README.zh.md)维护完整性及安全退出，[接入验收](../../../../packages/repo-seed/tests/acceptance/adoption/README.zh.md)维护真实宿主演练。原模块清单只作为迁移证据，不参与运行或交付。

稳定规则、skills、工具及配套说明原样复制。宿主修改自己的入口与显式范围配置，并从模板编写新文档。Guide README 说明模块材料；宿主 README 拥有项目指南目录。保留随附的双语参考文件，不因此给单语宿主增加翻译义务。

Markdown 链接与段落检查共用一份宿主清单。所有 i18n 消费者使用既有配对清单的显式 include 与 ignore 范围。排除活动扫描的历史可以保留三件套及独立保护；不配对例外仍禁止译文与 sidecar。通用文件发现不拥有 Notes 归档政策，seed 配置与 Notes 生命周期验证继续保留该保护。

[宿主本地快速接入](../../../../packages/repo-seed/README.zh.md#adopt-modules)在目标项目安装 CLI，选择 checks: [docs]，交付共享方法，并通过宿主 AGENTS.md 接通文档规则和实际检查。该选择不要求已有单语文档建立 Wiki、Notes、双语业务正文或 Git 基线。增加其他能力需要显式配置并满足各自前提。

## Alternatives considered

**接入时改写缺失链接与指令：**会隐藏缺失能力，并让不同宿主的升级材料分化。稳定材料的逐字节比较可以发现这些改写。

**接入时裁剪参考材料语言：**需要增加与编写单语项目内容无关的链接改写和打包规则。保留成对参考材料使本批范围保持克制。

**所有检查器共用一个范围：**会迫使全部接受链接检查的文档翻译，或让单语文档失去检查。Markdown 范围与双语范围承担不同义务。

## Consequences

[首批设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-01-%E6%9C%80%E5%B0%8F%E8%83%BD%E5%8A%9B%E7%BB%84%E5%90%88%E6%8E%A5%E5%85%A5%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md")覆盖新建和已有宿主中的公共文档独立、单语 Guide、Guide 与 i18n。[总体能力决定](2026-09-17-pluggable-capabilities.zh.md)拥有已实现架构及生命周期；本批证据不证明其他能力边界、替换或退出。[能力推广决定](2026-09-18-capability-rollout.zh.md)将原样交付扩展至其余模块；退出、替换及持续保护结果由[生命周期记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md")单独维护。

[接入决定](2026-09-15-cross-language-adoption.zh.md)仅在强制双语组合方面被部分替代。其宿主验证与归属声明约束、[独立方法决定](2026-09-16-independent-adopted-methods.zh.md)、写作约定及冻结历史决定继续有效。没有旧记录被完整替代或归档。

## Verification

[接入流程](../../../../packages/repo-seed/tests/acceptance/adoption/acceptance.ts)包含首批六个隔离宿主的稳定文件比较、执行文档中的业务任务、保留已有命令与历史，并核对负例的预期诊断。范围测试覆盖所有仍存在的配对文件及各消费者；Notes 生命周期测试提供归档保护证据。机械检查不能证明文字忠实或前提完整；[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fminimal-capabilities%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/minimal-capabilities/acceptance.md")单独记录语义审查、实际命令与剩余边界。

安装包验收在没有 Git 的宿主中执行快速接入的原始指令块、dry-run、seed、首次 lint、断链修复与重复 seed。宿主 README 和根指令保持不变；确定性检查不证明 Agent 实际采用方法或事实准确。
