# 无消费材料清理与验证

日期：2026-09-22。范围为当前 seed 的活动文档、skills、脚本、调用入口及其必要测试和追溯。决定理由由[删除无消费材料](../../../.agents/notes/implemented/simplification/2026-09-22-remove-unconsumed-material.zh.md)维护。

后续[全量验证](full-acceptance-2026-09-22.md)已完成现有 26 条宿主路径；下文保留最初定向验证的范围与原始结果。

## 审计边界

从根 AGENTS 和全部 SKILL 追踪活动 Markdown 引用，再核对 package 命令、TypeScript 导入、子进程、Git 驱动和样例读取。历史记录不作为活动导航桥梁，来源清单不作为消费证据。初始工作区已有 OpenKnowledge 设计、提案及追溯修改；本轮期间设计另有并行编辑，由其原任务维护，本次清理保留当前内容。

清理前检查 docs、skills 和 scripts 中 87 份活动 Markdown，78 份通过入口链接可达。其余 9 份中，7 份是提示词检查显式读取的样例；2 份是重复的配方导航正文。删除后为 85 份，其中 78 份入口可达，其余 7 份均有脚本读取。全部 skill references 和 templates 具有所属入口。已声明工具依赖和能力验收均有当前消费。

## 删除清单

| 材料 | 删除理由及现有归属 |
|---|---|
| docs/guide/recipes.md、recipes.zh.md、recipes.i18n.yaml | 无活动入站引用；[Guide](../../../packages/cli/assets/docs/guide/README.md)直接路由配方规则和模板，并拥有导航、公共方法与语言范围说明 |
| shared/markdown.ts：MarkdownFence、markdownFences | 无调用的围栏提取接口；实际检查使用 AST |
| shared/markdown.ts：markdownProseLines、htmlCommentRanges、hasRenderedTextOutsideComments、ColumnRange、OffsetRange、MarkdownProseLine；MarkdownHeadingLine.index/raw/depth | 无调用的正文提取链和无人读取的标题元数据；标题结果仅保留调用方读取的 text |
| shared/repo-files.ts：ReferenceViolation、findReferenceViolations | 无调用的逐行引用扫描器；保留文件发现与 glob 语义 |
| i18n/translation-pairing.ts：blobHash、parsePairMeta、renderPairMeta、PAIR_META_LINE | 无生产消费的旧配对原语；真实哈希和记录解析由专门模块承担 |
| i18n/translation-pairing.ts：parseTranslationMarkdown | 与公共 GFM 解析重复；现有调用方直接使用共享解析器 |
| i18n/gen-translation-brief.ts：parseMeta | 重复且宽松的 sidecar 解析；改用正式记录解析器，显式请求与自动发现都拒绝重复或额外键及不完整的已记录配对 |
| i18n/translation-links.ts：rewriteTranslationLinkLocales、TranslationLinkRewriteResult、ResolvedTranslationLink.locale | 改写 API 只有自测消费，locale 字段无人读取；保留目标语言检查、链接定位和比较规范化 |
| notes/agent-note-tree.ts：AgentNote.date、AgentNote 导出 | 日期字段仅被测试期望读取，类型无外部导入；保留文件名日期校验 |
| migration/scripts/verify-migration.ts：verifyMigration 导出、MigrationManifest.sourceCommit 类型字段 | 无外部调用或字段读取；保留 CLI 和来源 JSON 元数据 |
| capabilities/content-lifecycle.ts 与 adoption-acceptance.ts：replacementReviews | 删除每次原样输出的三条人工判词及专用样例；保留真实 Guide 执行、业务保护和历史语义审查 |

代码位置通过 [scripts](../../../packages/cli/src/README.zh.md)及[迁移工具](../../../scripts/maintenance/README.zh.md#history)导航。只服务已删除 API 的断言随之移除；共享链接定位器仍由实际使用的规范化和检查路径验证。三个被删除文档的当前补丁与清单项同步撤下，历史 Markdown 入站仅修复链接，原始证据保留。

## 验证结果

清理前文档聚合检查通过：159 份 Markdown、44 组配对、12 份活动 Notes；类型检查附加未使用局部与参数检查也通过。它们是基线结果，不能代表清理后的验证。

最终源码修改涉及 15 份 TypeScript，新增 75 行、删除 360 行，净删 285 行；另删除 3 份冗余文档及其 3 份旧补丁。新增一份双语清理决定及本专题证据。工作区基于 dcf981ce0b95e14cd49c7d894f8e942ec55aec64，未提交或推送；Node v24.15.0，Linux。[结果摘要](results.json)记录清单哈希、交付身份核对及实际范围。

| 检查 | 最终结果 |
|---|---|
| `pnpm run test:docs` | 最终聚合状态见[结果摘要](results.json)，覆盖链接、配对、来源、能力及 Notes 检查 |
| `pnpm run lint` | TypeScript 类型检查通过 |
| `pnpm run test:tools` | 14 个测试文件、309 项测试通过；[日志](tools.log.gz) |
| `pnpm run test:acceptance` | 38 条命令通过，包含 17 个预期拒绝场景；[原始结果](acceptance.json.gz) |
| `test:acceptance:adoption` 选定路径 | new-public、existing-full 共 2/26 条路径通过：447 条命令、7 个生命周期状态、4 个禁用检查器负对照；[原始结果](adoption.json.gz) |
| 最终交付身份 | 两个宿主共 200 份稳定交付文件与当前工作区字节一致，两个外层验收的清单哈希与最终清单相同 |
| 来源补丁重放 | 213 个目标、209 份补丁逐字节重放一致，706 次身份核对，无错误；[原始结果](provenance.json.gz) |
| 历史与并行工作 | 262 份来源及历史材料保持初始字节；2 处历史 Markdown 仅修复入站目标；189 条无关清单记录不变，既有 changes 内容保留。OpenKnowledge 提案及其补丁 6 份文件保持初始字节，设计的并行编辑不计入清理 |

独立复核发现无参数简报会吞掉已发现记录的解析失败。新增真实 CLI 断言先复现退出码 0 的错误结果，再移除静默跳过分支。最终测试同时覆盖显式请求、自动发现、重复键、额外键、残缺配对及正常基线恢复。

未复跑其余 24 条接入路径；未执行真实 Agent 旅程、翻译忠实度验收、其他操作系统或远端 CI。脚本化验收和静态入口可达性不证明 Agent 的实际读取行为。
