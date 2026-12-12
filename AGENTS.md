# 来源与许可

来源包括 deepseek-harness（DSH）与 OpenKnowledge，版本及许可见 [NOTICE](NOTICE)。来源引入已完成，当前实现由本仓库源码、决定记录与测试维护。[来源引入收束决定](.agents/notes/implemented/process/2026-11-09-source-import-closure.zh.md)保留历史提交与原始路径；再次主动引入上游改动时，单独记录版本、许可、适配及实际验收。

# 项目入口

<!-- repo-seed:entry:start -->
## Repo Seed

Apply these methods within the host's existing policies and selected checks.

### Enabled modules

<!-- repo-seed:module:docs:start -->

#### `docs`

- Follow the [documentation workflow](.agents/skills/seed-maintain-docs/SKILL.md) when editing project documentation.
- Verify documentation changes with `node dist/cli.js lint`, directly or through the host's documented check.

<!-- repo-seed:module:docs:end -->

<!-- repo-seed:module:notes:start -->

#### `notes`

- Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.
- Use the [default Notes writing rules](.agents/references/notes/README.md#when-to-write-one) to decide whether to add or update a Note.
- Before sealing, follow the [archive procedure](.agents/references/notes/archiving.md) and use a trusted pre-change Git baseline.

<!-- repo-seed:module:notes:end -->

<!-- repo-seed:module:i18n:start -->

#### `i18n`

- Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in `.agents/repo-seed-config.yml`.
- Review both language versions of a named pair before confirming it.

<!-- repo-seed:module:i18n:end -->
<!-- repo-seed:entry:end -->

## 本仓库政策

跨会话接手、验证 agent 行为、评审或准备发布时，按[维护者流程](docs/cookbook/maintainer-workflow.zh.md)选择证据和恢复步骤。

### 代码与文档归属

- CLI 编排归 `cli/`，实现、领域测试与快照归 `modules/` 下各自的模块。CLI 集成与安装宿主测试归 `tests/`。修改工具或测试前，读[设计规范](docs/core-guidelines/README.zh.md)、[测试入口](CONTRIBUTING.zh.md#checks-and-scope)及受影响目录的指令；审查时按[缺陷防范规则](docs/defensive-patterns/README.zh.md)检查受影响对象。
- 项目说明归 [`docs/`](docs/README.zh.md)，编辑时遵循[目录规则](docs/AGENTS.md)。设计提案与决定理由归 [Agent Notes](.agents/notes/)，按生命周期维护。验证日志放在忽略的 `.artifacts/`，需要长期保留的验证结论随所属决定或 PR 记录。
- 对外交付材料归各模块的 `assets/`。`.agents/skills/` 与 `.agents/references/` 通过相对软链接指向这些源文件。编辑共享材料和解析相对链接时，以实际源路径为准。

### 验证命令

从仓库根目录运行[开发命令](CONTRIBUTING.zh.md#start)。

- 文档改动运行 `pnpm run test:docs`。
- 工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。
- 工作区验收运行 `pnpm run test:acceptance:workspace`。
- Notes 生命周期验收运行 `pnpm run test:acceptance:notes`。
- 完整的确定性自检运行 `pnpm run test:all`，包含新项目旅程。
- 验证真实会话能否使用交付指引时，按[新项目与全新 agent 会话](CONTRIBUTING.zh.md#fresh-agent)单独运行 `pnpm run test:agent`，会消耗模型额度。

### 按任务选用 Skill

- 设计 Skill、面向模型的工具说明或上下文载入流程时，读 [seed-design-agent-tools](modules/writing/assets/skills/seed-design-agent-tools/SKILL.md)。
- 修改提示词、注释或诊断文案时，读 [seed-write-prose](modules/writing/assets/skills/seed-write-prose/SKILL.md)。清理会话残留时，读 [seed-trim-reasoning](modules/writing/assets/skills/seed-trim-reasoning/SKILL.md)。
- 按任务查阅[精简分析](modules/writing/assets/skills/seed-find-simplifications/SKILL.md)、[推送前验证](modules/writing/assets/skills/seed-verify-push/SKILL.md)或[代码审查](modules/writing/assets/skills/seed-review-code/SKILL.md)。
