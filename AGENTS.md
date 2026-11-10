# 迁移参考

Legacy 来源为 `deepseek-harness`（DSH），采用版本与许可见 [NOTICE](packages/repo-seed/licenses/DSH-NOTICE.txt)。来源引入已经完成，当前实现由本仓库 Git、决定记录和测试维护。原文、补丁及验收记录保留在[迁移留档](docs/records/source-import/README.zh.md#archive)指定的 Git 提交中，当前工作区不维护这些副本或目标哈希。再次主动引入上游改动时，单独记录来源、许可、适配与实际验收。当前文档与留档归属见[来源历史归属决定](.agents/notes/implemented/process/2026-11-10-source-import-documentation-home.zh.md)。

# 项目入口

可执行工具由 `packages/repo-seed/src` 维护，可复用规则由 `packages/repo-seed/assets` 维护；根 `.agents/skills` 和 Notes 规则是本仓库手动接入的材料副本，更新时审查并同步源文件。实际 Notes 与冻结归档保留根目录归属。

本仓库提供文档规则、共享写作方法和双语维护工具。根 AGENTS.md 统一维护任务方法、事实归属与检查要求。先读 [README](README.md) 的运行命令，再读取适用的[文档规则](packages/repo-seed/assets/docs/AGENTS.md)。

- 修改工具与测试：先读 [CLI 源码](packages/repo-seed/src/README.zh.md)、[测试入口](packages/repo-seed/tests/README.zh.md)及受影响目录指令。
- 文档组织与事实核对：[dsh-doc](packages/repo-seed/assets/.agents/skills/dsh-doc/SKILL.md)。
- 文字完整性与审查：[dsh-prose-standard](packages/repo-seed/assets/.agents/skills/dsh-prose-standard/SKILL.md)。
- 会话残留清理：[dsh-trim-cot-leakage](packages/repo-seed/assets/.agents/skills/dsh-trim-cot-leakage/SKILL.md)。
- 非琐碎改动在同一变更中新增或更新相关 [Agent Note](packages/repo-seed/assets/.agents/notes/README.md)，按 [Notes 入口](packages/repo-seed/assets/.agents/notes/AGENTS.md)检查替代关系；`.agents/notes/archived/` 是永久冻结区，不编辑正文或出站链接；保留入站引用检查和专属封存验证。

## 本仓库采用的文档能力

- 系统组成与接口说明遵循 [Reference](packages/repo-seed/assets/docs/reference/README.md)。
- 使用、开发与操作指南遵循 [Guide](packages/repo-seed/assets/docs/guide/README.md)。
- 测试政策遵循 [Testing](packages/repo-seed/assets/docs/testing/README.md)。
- 决定记录遵循 [Notes](packages/repo-seed/assets/.agents/notes/README.md)。
- 故障分析遵循 [Postmortem](packages/repo-seed/assets/docs/postmortem/README.md)。
- 本仓库活动文档及 Notes 维护中英文，遵循 [i18n](packages/repo-seed/assets/docs/i18n/README.md)，范围由下述清单声明。

- 检查范围由 [Markdown 清单](.agents/config/docs/markdown-scope.manifest.json)和[双语清单](.agents/config/i18n/translation-pairing.manifest.json)声明；宿主业务事实与命令由目标项目自己的入口绑定。
- 日常双语更新按 [i18n 规则](packages/repo-seed/assets/docs/i18n/README.md) 执行；扩展翻译 skill 仅在用户显式调用时使用。
- 本项目当前说明、产品设计与正式工程验收归 [docs/](docs/README.zh.md)，遵循[项目文档规则](docs/AGENTS.md)。来源历史从[来源引入记录](docs/records/source-import/README.zh.md)查阅；新的来源引入单独记录版本、许可、适配及实际验收。对外交付规则归 `packages/repo-seed/assets/`。
- 文档改动运行 `pnpm run test:docs`；工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。第一批外层验收使用 `pnpm run test:acceptance:workspace`，Notes 生命周期验收使用 `pnpm run test:acceptance:notes`。

- 首次接入的配置说明见[接入说明](README.zh.md#adopt-modules)；开发方法见 [精简分析](packages/repo-seed/assets/.agents/skills/dsh-find-simplifications/SKILL.md)、[验证选择](packages/repo-seed/assets/.agents/skills/dsh-pre-push-checks/SKILL.md)及[代码审查](packages/repo-seed/assets/.agents/skills/dsh-code-review/SKILL.md)。历史材料按[迁移留档入口](docs/records/source-import/README.zh.md#archive)读取，seed 完整自检使用 `pnpm run test:all`；业务检查由宿主项目定义。
