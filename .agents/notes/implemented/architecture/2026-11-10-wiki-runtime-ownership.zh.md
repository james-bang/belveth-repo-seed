# Agent Note: Wiki 运行时归属

Status: implemented

[English](2026-11-10-wiki-runtime-ownership.md) | 中文

## 问题

Wiki 编排和原生 Markdownlint 配置散在顶层 CLI（命令行界面）操作旁，实际消费的规则又放在来源目录下。查找当前行为需要沿着引入历史跨目录追踪，缺少单一领域归属；来源署名、宿主既有诊断与配置仍需延续。

## 决定

[Wiki](../../../../packages/repo-seed/src/modules/wiki/README.zh.md)维护检查实现、原生配置以及其运行时消费的 19 个规则、元数据和辅助模块。已有元数据、项目级与正文规则分组保留在本领域内。聚合检查直接导入 wiki/lint，测试调用方导入对应实现，不建立旧源码路径的转发树。

领域归位当时只调整相对导入和导航，保留该阶段的规则实现、导出、诊断、错误处理与宿主配置。通用 Markdown 解析继续服务于实际 Markdown 和 i18n 消费方，不引入通用插件、规则注册或共享基类抽象。

当前源码保留 CLI 行为与测试实际消费的辅助代码。定向调用核查没有发现 appliesTo 摘要与零匹配枚举、Frontmatter 前置写入、规则分组展示元数据、单层配置提取或 Schema 映射展示函数的消费者，因此移除这些上游辅助功能；实际匹配、Schema 校验、原生配置与诊断继续保留。交付源码不代表提供公开库 API，但未知外部代码是否导入被移除的内部名称尚未验证。提示词检查器也直接从真实 src 路径读取包内样例，与宿主模板分开读取，不再使用虚拟 scripts 路径适配。运行样例与预期输出保持不变。

npm 包在构建产物旁交付归位后的对应源码，源码清单与实际 tarball 安装结果做字节对比。来源身份继续由 NOTICE、许可和[冻结引入证据](../process/2026-11-09-source-import-closure.zh.md)保留；当前开发不再生成引入补丁或改写登记哈希。

[统一 CLI](2026-11-09-unified-knowledge-cli.zh.md)继续维护有限检查选择与宿主边界，[来源收束](../process/2026-11-09-source-import-closure.zh.md)维护证据保留，[无消费材料清理](../simplification/2026-09-22-remove-unconsumed-material.zh.md)保留按真实消费方判断删除的理由。本决定落实领域位置，不替代这些独立理由；没有 Note 被归档或删除。

## 相关提案

[文档基础提案](../../proposed/architecture/2026-11-11-document-foundation-refactor.zh.md)讨论通用格式能力的独立归属。其第 3 批实施替代本决定原有的位置条款：通用格式与校验现归 foundation，modules/wiki 维护范围、默认政策和编排。本决定继续维护署名、诊断、显式消费者迁移及保护义务。

## 曾考虑的替代方案

**继续按上游来源归集维护中的规则：**保留引入布局，但在来源维护结束后，仍让来源身份表现为当前行为的维护归属。

**把全部 Wiki 规则并入通用 Markdown 辅助模块：**使独立文档维护消费方依赖特定领域，其当前职责足以支持分别归属。

**移动时重写解析器或删除规则导出：**把行为变化混入位置调整，扩大超出目录问题的验证范围。选择保留实现并验证输出等价。

## 后果

维护者在单一目录查找 Wiki 运行时行为。内部源码路径消费方需要同步，公开命令和宿主文件无需迁移。[执行记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fwiki-runtime-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/wiki-runtime-layout/acceptance.md")维护 PDCA、行为对照、安装源码证据与独立审查。既有无关工作单独保留，包括搬迁检查文件中的修改。冻结历史保持不变。
