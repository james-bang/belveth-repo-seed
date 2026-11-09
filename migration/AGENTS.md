# 迁移材料规则

这里维护 seed 自身的迁移设计与证据。先读[迁移总览](README.zh.md)，文档格式遵循[公共文档规则](../packages/cli/assets/docs/AGENTS.md)。

- 迁移根目录只放规则、总览与跨批次总账：AGENTS.md、README 双语三件套、files.json、changes.md。长期能力清单与接入说明归[仓库根目录](../README.zh.md#adopt-modules)，不随迁移批次归档；某轮实施产生的材料不得新增在迁移根目录。
- 报告、蒸馏、演练、原始结果、日志与该轮调整清单放入 `records/<主题>/`，同一主题放在一起，不按文件格式拆成全局 reports/results/logs。主题使用简短英文 `kebab-case`，只为实际材料建目录；整理既有材料时保留文件名，新材料在主题内使用能说明用途的名称。
- 来源引入与迁移实施设计写入 `migration/designs/`；BelVeth 产品设计归 [docs/designs](../docs/designs/)，项目说明归 [docs](../docs/README.zh.md)。迁移设计实施及必需验收完成后移入 `migration/designs/completed/`，以实施记录判定完成，不能只依据设计的“已验收”状态。保留原文中的历史状态与覆盖边界，只修复必要导航。迁移设计不属于目标项目模板，也不替代 Agent Notes。
- 设计文件使用 `YYYY_MM_DD-两位序号-主题.md`，同日序号递增；保留日期、来源、依据与关联信息。状态明确为“待验收”或“已验收”，未执行的验收要求不得写成实际结果。迁移设计使用中文，延续已验收的设计格式。
- DSH/legacy 的来源引入已完成。[清单](files.json)中的 `historicalFiles` 保留结束时的登记信息，`targetHash` 描述历史版本，不要求当前文件匹配。Legacy 及本仓库普通开发不再刷新这些条目、旧补丁或迁移总账；Git、活动决定记录和测试维护后续演进。再次主动引入 DSH 改动时，单独记录该次来源、版本和适配。
- CLI/OpenKnowledge 的持续追溯仍由 `files` 中的活动条目维护，相关适配理由进入[差异记录](changes.md)，目标、原文及补丁哈希按原约定更新。历史条目不得被当成活动条目重新维护。
- `upstream/` 保存固定来源原文。`patches/` 中由 `historicalFiles` 引用的 DSH/legacy 补丁冻结保留，由活动 `files` 引用的 CLI 补丁继续维护。原文快照与既有历史证据不是活动指令，不得改写为当前实现或重新生成。
- 实际运行结果、目标版本、环境和未覆盖部分放入迁移验收材料，与设计中的验收要求分开。已有版本的运行证据不能冒充当前版本结果。
- 迁移验收的日常重跑输出留在忽略的 `migration/.artifacts/`；正式保留的验收证据放入对应主题目录，报告注明版本、环境、命令和未覆盖范围，并链接原始结果。同一主题再次验收时使用可区分的日期或版本文件名，不覆盖既有结果。
- `changes.md` 维护原要求、适配理由与能力影响，`files.json` 区分活动追溯与冻结的来源引入记录，专题报告维护实际结果；总览提供导航，不重复正文。历史整理补丁随该轮记录保存，`patches/` 按清单中的活动或历史归属保存逐文件补丁。
- 整理时原始 JSON、日志、历史补丁与来源快照保持字节不变；非冻结 Markdown 只修复必要导航，保留原版本、数字和结论。已冻结 Notes 不移动、不修改。历史输出中的旧路径按当时版本理解，不作全局替换。
- 当前仍需维护的决定理由放入 [Notes](../packages/cli/assets/.agents/notes/README.md)，链接完整迁移设计。通用工具说明由 [scripts](../packages/cli/src/README.zh.md)维护；来源验证归 migration/scripts，整仓恢复验收归 packages/cli/tests，模块交付与退出预检归[模块检查](../scripts/maintenance/README.zh.md)，独立接入及生命周期验收与样例归[接入验收](../packages/cli/tests/adoption/README.zh.md)。
- 移动文档时同步修复有效入站链接、相对链接、检查范围和配对配置；不得为修复历史路径改写已封存内容。文档改动运行 `pnpm run test:docs`，工具变动还运行 `pnpm run lint` 与 `pnpm run test:tools`；流程变化执行对应隔离验收。
