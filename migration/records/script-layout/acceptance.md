# 脚本职责归位实施验收

- 日期：2026-09-22 至 2026-09-23；执行时间见[验证汇总](verification.json)的 UTC 时间。
- 版本：`d4f2cc564f382543271fc1a0f3fb528a188a16a6` 加本轮未提交工作区；未提交、未推送，未执行远端 CI。
- 依据：[完整设计](../../designs/completed/2026_09_22-04-脚本职责归位设计.md)与[归位决定](../../../.agents/notes/implemented/process/2026-09-22-script-responsibility-layout.zh.md)。

## 实施范围

模块交付检查与退出预检归入 [module-checks](../../../packages/legacy/scripts/module-checks/README.zh.md)，独立宿主接入、生命周期演练和样例归入 [tests/adoption](../../../packages/legacy/tests/adoption/README.zh.md)。Markdown 解析与条件引用规则归 Markdown，仓库发现归 repository，测试清理归 i18n。原 capabilities/shared 目录撤销，公开命令、参数、结果位置和模块依赖保持不变。

导入、临时宿主复制、交付清单、类型检查与来源扫描同步更新；宿主不得依赖两个 seed 专用目录，新负例覆盖直接引用、符号链接和验收目录中漏记的 TS/Python 文件。文档中检查、验收、退出、替换及公共辅助契约各有归属，独立审查未发现必需契约或例子丢失。旧归属决定仅部分替代，没有归档既有 Notes。

## 实际验证

| 检查 | 结果 |
|---|---|
| `pnpm run test:docs` | [聚合日志](docs.log)：链接、格式、预算、双语、来源、模块边界、Notes 与 prompt 检查通过 |
| `pnpm run lint` | 根仓库及迁移隔离宿主均通过类型检查 |
| `pnpm run test:tools` | [独立仓库日志](tools.log)：14 个测试文件、313 项测试通过 |
| `pnpm run test:acceptance` | [日志](migration-acceptance.log)：40 条操作、19 个预期拒绝通过 |
| `pnpm run test:acceptance:notes` | [日志](notes.log)：89 条操作、31 个预期拒绝通过 |
| `pnpm run test:acceptance:adoption` | [日志](adoption.log)：默认全部 26 个新旧宿主组合、74 个生命周期状态、5512 条命令、102 个检查旁路负对照通过 |
| 来源补丁重放 | [审计结果](provenance-review.json)：216 个目标逐字节一致，212 份补丁零模糊、零偏移重放，4 项无补丁直接比较 |
| 历史与工作区保真 | 238 份已跟踪来源、冻结材料及历史 JSON/log 与 HEAD 字节一致；OpenKnowledge 并行改动保持其收尾时的当前内容 |

第一次根仓库工具测试发生在并行文档迁移尚未生成新 sidecar 时，当前声明检查失败，其余 312 项通过。补齐配对后，[定向复跑](module-checks.log)的 44 项模块检查测试通过；随后迁移隔离仓库完整工具套件 313 项通过。没有放宽检查或跳过失败用例。

完整宿主验收未设置用例过滤，覆盖当前模块清单的全部组合及所带生命周期分支，包含干净克隆、退出及重新采用、Guide 替换、Notes 持续保护和恢复。负对照会故意造成检查器错误成功，汇总按 `negativeControlCaught` 区分已捕获旁路，不能把原始状态单独解释为未处理失败。

[验证汇总](verification.json)保留命令计数、受检源码哈希、阶段清单哈希、日志身份及完整临时结果文件哈希。完整逐命令 JSON 保留在忽略的 `.artifacts/`；本目录日志与汇总不冒充其全部输出。最终文档生命周期收尾可能改变清单哈希，源码身份单独核对，阶段验收结果不追溯改写。

## 边界

本轮验证在本机 Linux 与 Node.js v24.15.0 下完成。pnpm 在沙箱内无法访问其数据库，已在获准环境执行，未修改依赖或降低测试要求。没有验证远端 CI、Windows 或任意外部宿主配置冲突；脚本化宿主演练不证明真实 Agent 遵循入口或翻译语义正确。工作区原有其他任务改动未纳入本次实现声明。OpenKnowledge 的 Notes 与补丁在验收期间被其他工作更新，起始与收尾哈希分别保存在验证汇总；本轮未回退或覆盖这些改动。

收尾发现并行 CLI 工作新增 `packages/cli` 并修改 pnpm 锁文件及 workspace 配置；这两份文件不属于本轮重构，未被纳入 L01 或回退。阶段验收结果对应各自的受检快照，不作为该 CLI 工作的验收。最终聚合检查的状态另行记录。

## 最终收尾状态

决定已归入 implemented，完整设计归入 completed，设计原始“待验收”文字按历史保留规则保留，以本记录说明实际完成情况。收尾[文档聚合日志](final-docs.log)中，169 份 Markdown 链接与段落、预算、skill 元数据及 46 组双语配对通过；来源检查只报告并行 CLI 工作的 pnpm-lock.yaml 与 pnpm-workspace.yaml 未记录变更，聚合退出码为 1。没有为通过检查接管或回退这两份文件。

模块检查、14 份活动 Notes 的分类与格式、封存及翻译 prompt 检查另行通过；封存检查的 Git 子进程在沙箱中被 EPERM 拒绝后，在获准环境复跑通过。最终 `git diff --check` 通过。[收尾来源审计](final-provenance-review.json)确认本轮 66 个 L01 条目全部重放一致、没有偏移；其余条目只有上述两份 pnpm 文件不一致。阶段完整验收已经通过，但不能据此宣称包含并行 CLI 改动的整个最终工作区聚合通过。

完成验收后，并行 CLI 工作还扩展了根 package.json 的 lint、test:tools 并新增 build:cli；本轮迁移后的两个脚本入口仍保留。这些新增 CLI 命令不属于此前 313 项工具测试的覆盖声明。受检与随后观察到的 package.json 哈希分别记录在验证汇总中；以上审计结论均对应日志和哈希所标明的时间点，不表示持续变化的共享工作区已经整体通过。

## 提交前隔离验证

2026-09-23 按本次重构范围构造临时提交副本，保留 HEAD 中的 CLI 设计，排除并行 CLI 的产品实现、依赖、工作区配置及根命令扩展；共享 README、命令入口与来源总账按本轮变更拆分。56 项受检源码与配置的哈希与完整验收时一致，独立审查未发现混入 CLI/OpenKnowledge 改动。

[隔离文档检查日志](commit-docs.log)记录提交副本的完整 test:docs 通过，包括来源检查。运行复用已安装依赖，仅对该进程关闭 pnpm 自动重装；没有验证新的依赖安装。此前共享工作区的并行改动报错仍保留为历史观察，不属于此次提交内容的失败。

暂存区空白检查仅报告 Vitest 原始定向日志结尾的空行；为保留日志字节不改写该文件，关闭 blank-at-eof 提示后其余空白检查通过。
