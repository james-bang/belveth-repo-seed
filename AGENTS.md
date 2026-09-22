# 迁移参考

借鉴项目为 `deepseek-harness`，本地路径：`/data/repos/deepseek-harness`。该路径仅供核对上游；seed 的运行和验证不依赖它。

# 项目入口

本仓库提供文档规则、共享写作方法和双语维护工具。先读 [README](README.md) 的运行命令，再按任务读取 [文档规则](docs/AGENTS.md)。

- 文档组织与事实核对：[dsh-doc](.agents/skills/dsh-doc/SKILL.md)。
- 文字完整性与审查：[dsh-prose-standard](.agents/skills/dsh-prose-standard/SKILL.md)。
- 会话残留清理：[dsh-trim-cot-leakage](.agents/skills/dsh-trim-cot-leakage/SKILL.md)。
- 非琐碎改动在同一变更中新增或更新相关 [Agent Note](.agents/notes/README.md)，按 [Notes 入口](.agents/notes/AGENTS.md)检查替代关系；`.agents/notes/archived/` 是永久冻结区，不编辑正文或出站链接；保留入站引用检查和专属封存验证。

## 本仓库采用的文档能力

- 系统组成与接口说明遵循 [Reference](docs/reference/README.md)。
- 使用、开发与操作指南遵循 [Guide](docs/guide/README.md)。
- 测试政策遵循 [Testing](docs/testing/README.md)。
- 决定记录遵循 [Notes](.agents/notes/README.md)。
- 故障分析遵循 [Postmortem](docs/postmortem/README.md)。
- 本仓库活动文档及 Notes 维护中英文，遵循 [i18n](docs/i18n/README.md)，范围由下述清单声明。

- 检查范围由 [Markdown 清单](scripts/markdown/markdown-scope.manifest.json)和[双语清单](scripts/i18n/translation-pairing.manifest.json)声明；宿主业务事实与命令由目标项目自己的入口绑定。
- 日常双语更新按 [i18n 规则](docs/i18n/README.md) 执行；扩展翻译 skill 仅在用户显式调用时使用。
- 设计、实施或审查 seed 自身的迁移时，先读[迁移规则](migration/AGENTS.md)。迁移设计写入 `migration/designs/`；目标项目采用的文档材料按 `docs/` 规则维护。
- 文档改动运行 `pnpm run test:docs`；工具改动还运行 `pnpm run lint` 和 `pnpm run test:tools`。第一批外层验收使用 `pnpm run test:acceptance`，Notes 生命周期验收使用 `pnpm run test:acceptance:notes`。

- 首次接入的配置说明见[接入说明](README.zh.md#adopt-modules)；开发方法见 [精简分析](.agents/skills/dsh-find-simplifications/SKILL.md)、[验证选择](.agents/skills/dsh-pre-push-checks/SKILL.md)及[代码审查](.agents/skills/dsh-code-review/SKILL.md)。seed 完整自检使用 `pnpm run test:all`，业务检查由宿主项目定义。
