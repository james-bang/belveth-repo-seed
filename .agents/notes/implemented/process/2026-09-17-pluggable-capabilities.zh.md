# Agent Note: 能力可插拔与显式依赖

Status: implemented

[English](2026-09-17-pluggable-capabilities.md) | 中文

## Problem

[文档套件退役决定](../simplification/2026-11-11-optional-document-bundles-retirement.zh.md)替代本记录中 Reference、Guide、Testing 和 Postmortem 的交付条款。这些条款描述原有组合；独立规则归属、宿主事实保留、显式采用及安全退出的理由仍适用于保留能力。

[Notes/i18n 解耦决定](2026-09-22-notes-i18n-decoupling.zh.md)局部替代本记录中强制双语 Notes 与保留 i18n 的要求。这些条款描述原组合；当前语言形式和退出规则由该决定维护。下文独立的生命周期、历史、归属及采用理由继续有效。

[Markdown 组合决定](2026-09-22-markdown-module-composition.zh.md)部分替代本记录的模块分类、skills 归属与接入入口。独立要求与历史证据仍在其记录范围内有效。

公共规则要求可选能力，或接入样例通过改写指令掩盖缺失依赖时，模块就无法独立采用。仅按文件选择不能建立完整、可维护的能力边界。退出模块后还可能留下宿主内容及历史义务，单靠删除文件无法处理。

## Decision

可复用规则和模板由 [CLI 资源源树](../../../../packages/repo-seed/assets)维护，宿主声明实际采用范围、事实、检查与保留历史。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)维护固定交付和有限检查选择；[资源验证与退出预检](../../../../scripts/maintenance/README.zh.md)维护完整性及安全退出，[接入验收](../../../../packages/repo-seed/tests/acceptance/adoption/README.zh.md)维护真实宿主演练。原模块清单只作为迁移证据，不参与运行或交付。

每个可选模块都依赖公共基础。普通内容模块、base-docs 和开发方法没有其他必需能力；Notes 依赖 i18n，并保留双语三件套约定。开发方法绑定真实项目事实及命令，不要求 seed 模板位置。[能力检查](../../../../scripts/maintenance/verify-capabilities.ts)检查唯一归属、已声明依赖闭包、可识别的 TypeScript 与 Markdown 引用及检查交付。foundation 不能依赖上层模块，采用的稳定材料不能依赖迁移记录或未声明的 seed 维护材料。

[首批设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-01-%E6%9C%80%E5%B0%8F%E8%83%BD%E5%8A%9B%E7%BB%84%E5%90%88%E6%8E%A5%E5%85%A5%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-01-最小能力组合接入与验收设计.md")和[最小组合决定](2026-09-18-minimal-capability-adoption.zh.md)定义公共文档独立、单语 Guide、Guide 与 i18n。[推广方法](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-02-%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E6%96%B9%E6%B3%95%E4%B8%8E%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-02-能力推广实施方法与验收设计.md")、[第二批计划](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_18-03-%E7%AC%AC%E4%BA%8C%E6%89%B9%E8%83%BD%E5%8A%9B%E6%8E%A8%E5%B9%BF%E5%AE%9E%E6%96%BD%E8%AE%A1%E5%88%92.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_18-03-第二批能力推广实施计划.md")及[推广决定](2026-09-18-capability-rollout.zh.md)将原样交付扩展至其余模块，保留新建及已有宿主的事实、命令、记录和归档封存。各批证据保留原有覆盖边界。

[第三批设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_20-01-%E7%AC%AC%E4%B8%89%E6%89%B9%E8%83%BD%E5%8A%9B%E9%80%80%E5%87%BA%E6%9B%BF%E6%8D%A2%E4%B8%8E%E6%95%B4%E4%BD%93%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_20-01-第三批能力退出替换与整体验收设计.md")定义退出与替换。seed 的[只读退出预检](../../../../scripts/maintenance/capability-exit.ts)接收显式宿主 Git 根、保留集合及完整可信变更前提交 SHA。它拒绝缺失依赖而不自动补齐，独立于宿主扫描过滤器发现实际活动 Notes，并对照基线封存验证当前归档。活动残片，或当前、基线任一侧的冻结历史，均要求保留 Notes、i18n 和 foundation。参考指令及空清单本身不产生永久保留义务。

[退出流程](../../../../scripts/maintenance/README.zh.md#exit)分别盘点交付文件与宿主产物、指定持续维护归属、检查前提、更新宿主路由及引用、恢复所属注册，并仅删除明确审查过的无用材料。普通内容、真实工程事实、业务行为、历史和归属声明在退出后保留。调整失败时只恢复本次文件及配置，再验证原组合。保留集合描述必需材料和保护，不代表全部保留工作流都继续新增内容。

[停止新增 Notes](../../../../packages/repo-seed/assets/modules/notes/README.zh.md#stop-creating-notes)将新决定转交指定宿主归属，既有事实、生命周期和双语义务继续成立。外部决定不授权删除旧三件套，也不允许把旧决定改写成相反决定。原未来价值与替代规则继续适用；冻结历史保留字节、路径、三件套、仅追加封存、可信基线、入站链接及实际执行的验证。

[i18n 退出](../../../../packages/repo-seed/assets/foundation/references/i18n/maintenance.zh.md#leave-and-rejoin)分别处理活动范围、入站语言目标及 Git 合并属性，保留普通文档、译文、最后确认的 sidecar、历史及恢复 refs。重新采用先发现相对已记录基线的变化，再审查、同步并确认选定配对。不能假设普通 clone 会传递本地 snapshot refs 或 Git 注册。

[替换](../../../../scripts/maintenance/README.zh.md#replace)先验证消费方的任务、输入、输出、失败行为、维护及历史保证，再撤销旧路由。宿主事实或命令绑定可以改变而不改稳定正文。宿主自有 Guide 方法只有在保留指南满足受众、前提、操作、结果、恢复及维护规则，并且真实任务可用时，才构成具体内容替换。包装、同名或成功的空检查器不能证明兼容。

## Alternatives considered

**将每个模块集中到一个目录：**物理归属更明显，但需要更大范围的移动和接入映射，也不能单独解除语义依赖。显式归属与依赖契约可以处理真实耦合，同时保留有用的领域目录。

**将所有能力视为彼此独立的可选项：**会掩盖 Notes 对双语记录的真实依赖。必需依赖必须声明，非法组合必须拒绝。

**通过删除文件或缩小扫描范围证明退出：**可能隐藏剩余内容及历史义务。显式保留集合、实际记录发现、可信基线验证及退出后的负例保留这些义务，无需引入安装器、卸载器或后台注册表。

**通过名称或命令成功认证替换：**遗漏失败、维护和历史保证。消费方的具体任务与语义审查共同证明具体替换，不认证任意第三方实现。

## Related decisions

[能力维护材料归属](2026-09-21-capability-maintenance-ownership.zh.md)维护根目录清单、接入入口与能力工具目录的归属。它保留本记录的能力约束，将长期维护与迁移证据分开。

[接入决定](2026-09-15-cross-language-adoption.zh.md)和[独立方法](2026-09-16-independent-adopted-methods.zh.md)除最小组合决定替代的强制双语组合约束外，继续拥有各自的活动职责。来源独立、项目验证和归属声明约束仍然有效。[最小组合决定](2026-09-18-minimal-capability-adoption.zh.md)和[推广决定](2026-09-18-capability-rollout.zh.md)保留稳定材料、范围及事实归属理由；其历史验收不证明退出行为。

[模块写作契约](2026-09-16-module-writing-contracts.zh.md)、[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)和[迁移材料归属](2026-09-17-migration-material-organization.zh.md)仍有独立义务。七份相关 implemented 记录全部保留活动状态；不会仅因总体能力架构已实现，就符合合并删除或归档条件。

## Consequences

宿主可以按必需依赖闭包选择、维护能力，再显式转交归属或停止工作流，同时保留适用保护。普通单语内容没有翻译义务。来源追溯、历史产物和宿主业务检查与文档检查分开。接入及退出不能删除必要指令或将缺失链接降为纯文字来制造成功。

活动 Notes 或冻结历史仍存在时，完整 Notes 与 i18n 材料继续保留。这限制自动移除，但避免增加只读归档交付变体。静态检查覆盖可识别的归属及引用关系；自然语言义务、事实准确性、普通内容归属和替换保证仍由语义审查判断。过大的公共基础或被削弱的聚合可能重新引入耦合或移除保护，因此两者都保留明确审查责任。

实现不提供自动安装或卸载、能力运行时、任意第三方认证、单语 Notes 模式、语言裁剪或依赖包裁剪。运行时计算路径、任意 shell 调用、远端 CI、其他操作系统、任意宿主依赖冲突及模型翻译质量仍不属于机械证据覆盖范围。

## Verification

[架构测试](../../../../scripts/maintenance/verify-resources.ts)和[退出测试](../../../../packages/repo-seed/tests/maintenance/capability-exit.spec.ts)演练真实 CLI（命令行界面）诊断、非法依赖与归属、历史保留及宿主无写入。[接入流程](../../../../packages/repo-seed/tests/acceptance/adoption/acceptance.ts)包含内容替换、i18n 退出／重新采用及 Notes 持续保护分支，覆盖实际任务、负对照、恢复和干净 clone 检查。

[生命周期验收记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/acceptance.md")拥有已执行命令、最终快照身份、专项与聚合结果、来源重放及剩余验证缺口。[语义审查](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fcapability-lifecycle%2Fsemantic-review.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/capability-lifecycle/semantic-review.md")记录内容及替换判断和七份决定的保留理由。implemented 状态记录已交付源码和规则，不将设计验收、测试源码或旧批结果视为最终聚合、远端 CI、提交或推送已完成的证据。
