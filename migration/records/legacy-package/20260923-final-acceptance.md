# Legacy 最终整合验收

- 日期：2026-09-23
- 状态：实现与必需本地验收完成。
- 设计：[Legacy 独立包与手动接入设计](../../designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)。
- 环境：Linux、Node.js v24.15.0、pnpm 11.7.0；实施修改未提交、未推送。

## 范围与结果

[范围补丁](20260923-pending-scope.patch)已应用：双语检查忽略根 `docs/**`、`scripts/**` 的生成别名，继续完整检查 `packages/legacy` 中的源文件。根 Markdown 检查仍覆盖这些别名及源文件，Notes 与冻结历史保护保持启用。补丁文件保留最初的记录名称。

维护验收保留目录和文件 symlink，将测试文档放入可提交的包内源码路径。实际执行 `git clone --no-local`，确认新 clone 不继承 `refs/dsh/translation-pairing/snapshots`，再安装锁定依赖、重建生成别名，验证源文件索引与已提交历史恢复。生成别名的 `--write` 确认被拒绝；源文件的单边修改、缺失旧对象、结构错误等仍被检测。

`pnpm run test:acceptance` 的 50 次命令验证全部通过，包含文档聚合、类型检查、工具测试、真实 clone、故障注入与恢复，见[原始结果](20260923-final-repository.json)。最后的工作区文档检查见[输出](20260923-final-docs-verified.log)。

此前的 [330 项工具测试、26 个接入组合、独立安装与两种语言 Notes 验收](20260923-acceptance.md)仍分别保留原始证据。本轮调整宿主范围与维护验收，不修改 legacy 包运行代码或材料，安装包仍为 `.artifacts/delivery/belveth-legacy-0.1.0.tgz`；其哈希及包源码哈希见[状态记录](20260923-state.json)。

## 归属与边界

设计已移入 completed，相关 [Agent Note](../../../.agents/notes/implemented/architecture/2026-09-23-legacy-package.md)记录实际交付、取舍和验证。旧的职责、追溯与生命周期记录继续保留独立理由；实际 Notes、冻结归档和原始历史证据没有迁移或改写。

当前没有待执行的本轮实施项。未执行 npm 发布、远端 CI、其他操作系统或 Node.js 22 运行验收；声明范围与已运行环境的区别仍按前轮记录保留。机械检查不证明翻译语义或任意第三方宿主兼容。
