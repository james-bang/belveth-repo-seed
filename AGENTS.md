# 来源与许可

来源包括 deepseek-harness（DSH）与 OpenKnowledge，版本及许可见 [NOTICE](NOTICE)。来源引入已完成，当前实现由本仓库源码、决定记录与测试维护。历史来源证据从[Git 留档入口](docs/records/source-import/README.zh.md#archive)查阅；再次主动引入上游改动时，单独记录版本、许可、适配及实际验收。

# 项目入口

CLI 编排归 `cli/`，基础能力归 `foundation/src/`，Wiki 归 `modules/wiki/`，Notes 归 `modules/notes/`，可复用规则由 `foundation/assets` 维护；根 `.agents/skills` 与 `.agents/references` 下的各项通过相对软链接指向所属源，规则只在源文件维护。阅读及编辑共享材料时，以实际源位置解析相对链接；宿主配置仍读取根 `.agents/repo-seed-config.yml`。实际 Notes 与冻结归档保留根目录归属，活动 Notes 入口只链接共享规则。

本仓库提供文档规则、共享写作方法和双语维护工具。基础能力的测试与快照归 foundation/tests，CLI 与安装宿主测试归 tests；发布包括运行代码、规则与检查器样例。运行时只操作显式选定宿主，发布白名单排除本项目指令、配置与记录。根 AGENTS.md 统一维护任务方法、事实归属与检查要求。源码检出从根目录以 `node dist/cli.js` 调用 CLI；安装宿主使用 `repo-seed`。先读 [README](README.md) 的运行命令，再读取适用的[文档规则](foundation/assets/references/documentation-standard.md)。

- 修改工具与测试：先读 [项目架构](docs/architecture.zh.md)、[测试入口](README.zh.md#checks-and-scope)及受影响目录指令。
- 文档组织与事实核对：[seed-maintain-docs](foundation/assets/skills/seed-maintain-docs/SKILL.md)。
- 设计 Skill、面向模型的工具说明与按需读取流程：[seed-design-agent-tools](foundation/assets/skills/seed-design-agent-tools/SKILL.md)。
- 文字完整性与审查：[seed-write-prose](foundation/assets/skills/seed-write-prose/SKILL.md)。
- 会话残留清理：[seed-trim-reasoning](foundation/assets/skills/seed-trim-reasoning/SKILL.md)。
- 非琐碎改动在同一变更中新增或更新相关 [Agent Note](modules/notes/assets/references/notes/README.md)，按 [Notes 入口](modules/notes/assets/references/notes/README.md)检查替代关系；`.agents/notes/archived/` 是永久冻结区，不编辑正文或出站链接；保留入站引用检查和专属封存验证。

## 本仓库采用的文档能力

- 决定记录遵循 [Notes](modules/notes/assets/references/notes/README.md)。
- 本仓库活动文档及 Notes 维护中英文，遵循 [i18n](foundation/assets/references/i18n/maintenance.md)，范围由下述清单声明。

- 检查范围由[统一配置](.agents/repo-seed-config.yml)的 docs 与 i18n 分区声明；宿主业务事实与命令由目标项目自己的入口绑定。
- 日常双语更新按 [i18n 规则](foundation/assets/references/i18n/maintenance.md) 执行；扩展翻译 skill 仅在用户显式调用时使用。
- 本项目当前说明、产品设计与正式工程验收归 [docs/](docs/README.zh.md)，遵循[项目文档规则](docs/AGENTS.md)。来源历史从[来源引入记录](docs/records/source-import/README.zh.md)查阅；新的来源引入单独记录版本、许可、适配及实际验收。对外交付规则归 `foundation/assets/`。
- 文档改动运行 `pnpm run test:docs`；工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。第一批外层验收使用 `pnpm run test:acceptance:workspace`，Notes 生命周期验收使用 `pnpm run test:acceptance:notes`。

- 首次接入的配置说明见[接入说明](README.zh.md#adopt-modules)；开发方法见 [精简分析](foundation/assets/skills/seed-find-simplifications/SKILL.md)、[验证选择](foundation/assets/skills/seed-verify-push/SKILL.md)及[代码审查](foundation/assets/skills/seed-review-code/SKILL.md)。历史材料按[迁移留档入口](docs/records/source-import/README.zh.md#archive)读取，seed 完整自检使用 `pnpm run test:all`；业务检查由宿主项目定义。
