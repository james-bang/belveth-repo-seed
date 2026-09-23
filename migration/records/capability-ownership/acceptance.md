# 能力维护材料归属调整验证

- 日期：2026-09-21。
- 基线：`ec54a73` 加本轮工作区改动；本轮未提交、未推送。
- 依据：[归属决定](../../../.agents/notes/implemented/process/2026-09-21-capability-maintenance-ownership.zh.md)。
- 状态：本地实现与所选验收通过；没有执行远端 CI。

## 调整范围

模块清单与接入三件套迁到仓库根目录。能力检查、只读退出预检、接入验收及生命周期工具、测试和样例迁到 [scripts/capabilities](../../../packages/legacy/scripts/module-checks/README.zh.md)。来源验证与迁移维护验收保留在 migration/scripts。命令名、能力组合及 Notes 历史保护约束不变。

当前清单对新目录逐文件声明 seed 维护例外，不增加可选模块或通配豁免；架构检查拒绝交付材料反向引用新目录，包含符号链接真实目标。宿主接入验收断言不交付能力工具及根模块清单。历史 Markdown 仅调整有效链接，原始结果、来源快照和冻结材料保持不变。当前精确补丁及逐文件总账更新目标路径与身份。

## 验证结果

环境为 Linux x86_64、Node.js v24.15.0、Python 3.12.7、Git 2.50.1。受检版本由基线提交加本轮工作区定义；[验证汇总](verification-2026-09-21.json)保存受检文件总账和能力清单的 SHA-256、命令、结果、保留日志身份及原始临时结果哈希。工作区未提交，不能只用 HEAD 指代受检内容。

| 检查 | 实际结果 |
|---|---|
| `pnpm run test:docs` | 145 份 Markdown、40 组双语、9 份活动 Notes，以及预算、来源、能力边界、封存和 prompt 检查通过 |
| `pnpm run lint`、`pnpm run test:tools` | 类型检查通过；[工具日志](tools-2026-09-21.log)记录 13 个测试文件、269 项测试通过，包含 39 项架构和 21 项退出测试 |
| `pnpm run test:acceptance` | [迁移维护日志](acceptance-2026-09-21.log)记录独立 Git 仓库的 38 条命令与 17 个预期拒绝；新根入口正确复制，恢复后的聚合通过 |
| 所选 `test:acceptance:adoption` | [接入日志](adoption-2026-09-21.log)记录 10 个新旧宿主；完成 62 个生命周期状态、4038 条命令和 66 个检查旁路负对照，无未预期结果 |
| 精确补丁重放 | 199 个目标逐字节相等、193 份补丁零模糊零偏移重放、678 项身份检查通过 |
| 保真与范围 | 221 份既有来源、历史原始结果及冻结材料字节未变；11 份历史 Markdown 仅修改链接目标；能力依赖与宿主交付声明完全相同 |

接入复跑使用 `SEED_ADOPTION_CASES=new-public,existing-public,new-full,existing-full,new-guide-i18n,existing-guide-i18n,new-notes,existing-notes,new-notes-empty,existing-notes-empty pnpm run test:acceptance:adoption`。这十个组合覆盖所有迁移后的生命周期分支：公共基础退出、六类普通能力退出、Guide 方法替换、i18n 局部与完全退出及重新采用、Notes 活动残片和冻结历史保护、空记录退出与恢复。原有 Notes 生命周期验收也由所选 Notes 宿主调用；没有另行重跑根仓库的同一流程。

旁路负对照故意禁用检查器或移除聚合项，再由外层断言捕获错误成功；原始命令状态不能脱离 `negativeControlCaught` 标记解释为普通验收失败。完整逐命令 JSON 保留在忽略的 .artifacts 中，正式记录保留日志与汇总，不声称日志包含全部子命令输出。

原迁移材料组织与能力架构决定继续活动，并与新归属决定交叉引用；前者仅部分替代，后者的能力约束保持。没有归档或删除既有 Notes。

## 边界

本轮为本地目录归属调整；不改变模块依赖，不增加安装器、卸载器或目标项目注册表。接入复跑选择 34 个宿主组合中的 10 个，不代表其余 24 个组合本轮也已执行，也没有运行完整 `test:all`。历史完整验收继续属于其记录版本。远端 CI、跨平台和任意宿主依赖冲突不在本轮验证范围。
