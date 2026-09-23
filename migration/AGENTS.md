# 迁移材料规则

这里维护 seed 自身的迁移设计与证据。先读[迁移总览](README.zh.md)，文档格式遵循[公共文档规则](../packages/legacy/docs/AGENTS.md)。

- 迁移根目录只放规则、总览与跨批次总账：AGENTS.md、README 双语三件套、files.json、changes.md。长期能力清单与接入说明归[仓库根目录](../README.zh.md#adopt-modules)，不随迁移批次归档；某轮实施产生的材料不得新增在迁移根目录。
- 报告、蒸馏、演练、原始结果、日志与该轮调整清单放入 `records/<主题>/`，同一主题放在一起，不按文件格式拆成全局 reports/results/logs。主题使用简短英文 `kebab-case`，只为实际材料建目录；整理既有材料时保留文件名，新材料在主题内使用能说明用途的名称。
- 完整迁移设计写入 `migration/designs/`，不要写入 `docs/designs/`；后者不是 seed 迁移设计入口。实施及必需验收完成后移入 `migration/designs/completed/`，以实施记录判定完成，不能只依据设计的“已验收”状态。保留原文中的历史状态与覆盖边界，只修复必要导航。迁移设计不属于目标项目模板，也不替代 Agent Notes。
- 设计文件使用 `YYYY_MM_DD-两位序号-主题.md`，同日序号递增；保留日期、来源、依据与关联信息。状态明确为“待验收”或“已验收”，未执行的验收要求不得写成实际结果。迁移设计使用中文，延续已验收的设计格式。
- 适配的原要求、目标调整、理由、能力影响与验证方式写入[差异记录](changes.md)，逐文件原路径、目标路径、哈希与补丁由[清单](files.json)维护。本批必需能力缺失时不得宣称完成。
- `upstream/` 保存固定来源原文，`patches/` 保存对应精确差异；原文快照与既有历史证据不是活动指令，不得改写为 seed 自身历史。新调整更新对应目标补丁与清单，历史来源继续可追溯。
- 实际运行结果、目标版本、环境和未覆盖部分放入迁移验收材料，与设计中的验收要求分开。已有版本的运行证据不能冒充当前版本结果。
- 迁移验收的日常重跑输出留在忽略的 `migration/.artifacts/`；正式保留的验收证据放入对应主题目录，报告注明版本、环境、命令和未覆盖范围，并链接原始结果。同一主题再次验收时使用可区分的日期或版本文件名，不覆盖既有结果。
- `changes.md` 维护原要求、适配理由与能力影响，`files.json` 维护逐文件追溯，专题报告维护实际结果；总览提供导航，不重复正文。历史整理补丁随该轮记录保存，`patches/` 继续保存当前清单关联的逐文件精确补丁。
- 整理时原始 JSON、日志、历史补丁与来源快照保持字节不变；非冻结 Markdown 只修复必要导航，保留原版本、数字和结论。已冻结 Notes 不移动、不修改。历史输出中的旧路径按当时版本理解，不作全局替换。
- 当前仍需维护的决定理由放入 [Notes](../packages/legacy/.agents/notes/README.md)，链接完整迁移设计。通用工具说明由 [scripts](../packages/legacy/scripts/README.zh.md)维护；来源验证与迁移维护验收归 migration/scripts，模块交付与退出预检归[模块检查](../packages/legacy/scripts/module-checks/README.zh.md)，独立接入及生命周期验收与样例归[接入验收](../packages/legacy/tests/adoption/README.zh.md)。
- 移动文档时同步修复有效入站链接、相对链接、检查范围和配对配置；不得为修复历史路径改写已封存内容。文档改动运行 `pnpm run test:docs`，工具变动还运行 `pnpm run lint` 与 `pnpm run test:tools`；流程变化执行对应隔离验收。
