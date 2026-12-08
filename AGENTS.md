# 来源与许可

来源包括 deepseek-harness（DSH）与 OpenKnowledge，版本及许可见 [NOTICE](NOTICE)。来源引入已完成，当前实现由本仓库源码、决定记录与测试维护。历史来源证据从[Git 留档入口](docs/records/source-import/README.zh.md#archive)查阅；再次主动引入上游改动时，单独记录版本、许可、适配及实际验收。

# 项目入口

<!-- repo-seed:entry:start -->
## Repo Seed

Apply these methods within the host's existing policies and selected checks.

### Enabled modules

<!-- repo-seed:module:docs:start -->

#### `docs`

- Follow [documentation rules](.agents/references/documentation-standard.md) when editing project documentation.
- Use the installed `seed-maintain-docs` skill for document maintenance.
- Run `node dist/cli.js lint` after documentation changes.

<!-- repo-seed:module:docs:end -->

<!-- repo-seed:module:notes:start -->

#### `notes`

- Before a non-trivial change, search `.agents/notes/` for relevant active decisions and read them.
- For decision records, follow the [Notes rules](.agents/references/notes/README.md).
- **Host policy**
  - State when a decision requires a Note.
  - Keep archive checks tied to a trusted baseline.

<!-- repo-seed:module:notes:end -->

<!-- repo-seed:module:i18n:start -->

#### `i18n`

- Follow [bilingual maintenance](.agents/references/i18n/maintenance.md) within the scope declared in `.agents/repo-seed-config.yml`.
- Review both language versions of a named pair before confirming it.
- Before freezing records, apply the [original-path pairing procedure](.agents/references/i18n/maintenance.md#freezing-pairs).

<!-- repo-seed:module:i18n:end -->
<!-- repo-seed:entry:end -->

## 本仓库政策

### 代码与文档归属

- CLI 编排归 `cli/`，实现、领域测试与快照归 `modules/` 下各自的模块。CLI 集成与安装宿主测试归 `tests/`。修改工具或测试前，读[项目架构](docs/architecture.zh.md)、[测试入口](GUIDE.zh.md#checks-and-scope)及受影响目录的指令。
- 项目说明、产品设计和正式验收记录归 [`docs/`](docs/README.zh.md)，编辑时遵循[目录规则](docs/AGENTS.md)。
- 对外交付材料归各模块的 `assets/`。`.agents/skills/` 与 `.agents/references/` 通过相对软链接指向这些源文件。编辑共享材料和解析相对链接时，以实际源路径为准。

### Notes

- 为值得长期保留且理由尚未记录的决定[新增 Note](modules/notes/assets/references/notes/README.zh.md#when-to-write-one)。落地事实变化时，更新原 Note。记录随改动交付。
- `.agents/notes/archived/` 中的正文和出站链接永久冻结。保留入站引用检查，并以可信 Git 基线验证封存。

### 验证命令

从仓库根目录运行[开发命令](GUIDE.zh.md#start)。

- 文档改动运行 `pnpm run test:docs`。
- 工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。
- 工作区验收运行 `pnpm run test:acceptance:workspace`。
- Notes 生命周期验收运行 `pnpm run test:acceptance:notes`。
- 完整自检运行 `pnpm run test:all`。

### 按任务选用 Skill

- 设计 Skill、面向模型的工具说明或上下文载入流程时，读 [seed-design-agent-tools](modules/writing/assets/skills/seed-design-agent-tools/SKILL.md)。
- 修改提示词、注释或诊断文案时，读 [seed-write-prose](modules/writing/assets/skills/seed-write-prose/SKILL.md)。清理会话残留时，读 [seed-trim-reasoning](modules/writing/assets/skills/seed-trim-reasoning/SKILL.md)。
- 按任务查阅[精简分析](modules/writing/assets/skills/seed-find-simplifications/SKILL.md)、[推送前验证](modules/writing/assets/skills/seed-verify-push/SKILL.md)或[代码审查](modules/writing/assets/skills/seed-review-code/SKILL.md)。
