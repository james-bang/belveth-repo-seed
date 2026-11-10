# BelVeth CLI

[English](README.md) | 中文

通过 `bv` 初始化 Wiki、检查文档、维护 Notes 和双语配对。需要 Node.js 24 或更新版本。工具执行可确定的检查与机械写入；内容生成、翻译审查和归档判断由人或 Agent 负责。
## 使用

通过 `npm install --prefix <tools-dir> <tarball>` 安装本地包，再调用 `<tools-dir>/node_modules/.bin/bv`。源码工作区内运行 `pnpm --filter @belveth/cli build`，然后使用 `node packages/cli/dist/cli.js`。

```sh
bv seed --project /path/to/project --pack codebase-wiki --dry-run
bv seed --project /path/to/project --pack codebase-wiki
bv lint --project /path/to/project --json
```

seed 将公共 OKF 契约安装到项目 `.agents/config/SCHEMA.md`，将 Pack 文件树安装到 `content.dir`：首页、日志、契约、流程、目录说明和模板。已有文件保留。写入失败会报告已完成部分；修正原因后重跑。seed 不生成知识，也不更新已有方法。

### 接通知识入口

运行 seed 后，将任务方法与实际检查命令保留在根 AGENTS.md。按所选 Pack 的入口片段，将其入口手动合入宿主根 AGENTS.md。codebase-wiki 使用 [entrance-snippet.md](assets/packs/codebase-wiki/.belveth/entrance-snippet.md)，交付位置为 `<content.dir>/.belveth/entrance-snippet.md`。按片段说明调整路径，并核对合入后的链接。seed 不修改根 AGENTS.md。

<a id="adopt-modules"></a>

### 接入已有项目

在宿主项目安装 tarball：`npm install --save-dev <tarball>`，通过 `npx bv` 调用。先用 dry-run 审查将创建的材料，再执行 seed。新配置启用 `docs`、`wiki`、`notes`、`i18n`，并交付公共文档方法、共享 Skills、Notes 与 i18n 规则；可选格式资源位于安装包 `assets/docs/`，按需采用。旧配置未声明 `checks` 时保持 Wiki-only。只采用公共文档时可使用 `checks: [docs]`，无须 content 或 pack。

把选中的规则与检查命令显式合入宿主 AGENTS.md；seed 不自动合并该文件。采用 Notes 后，先在宿主 Git 根建立可信提交基线，再检查归档。已有配置和术语会被保留，需人工审查是否补充新增范围，重复 seed 不表示已完成合并。工具源码引用指向宿主 `node_modules/@belveth/cli`；若在独立 tools 目录安装，需显式调整这些引用。Wiki/OKF 的旧 Skills 可在自定义方法及有效引用迁移后按清单删除；seed 不负责删除或注册 Git。

旧 `bv-legacy verify-*` 检查由 `bv lint` 聚合承接；配对写入改为 `bv i18n confirm`，简报改为 `bv i18n brief`，归档写入改为 `bv notes seal --base <commit>`。sidecar、恢复历史和归档格式保留。已有宿主按[配置流程](#configuration-layout)移动清单。Git driver 已注册的宿主按[合并驱动说明](src/i18n/merge-setup.zh.md)更新路径并验证；不能把修改脚本路径当成自动完成迁移。

简报术语可以在配对清单中选择，见 [i18n 配置](src/i18n/README.zh.md#internals)。

### 维护包内资源

框架契约由 [assets/common/SCHEMA.md](assets/common/SCHEMA.md) 维护。内置 Pack 是 `assets/packs/codebase-wiki/` 下的普通文件树，以 [.belveth/SCHEMA.md](assets/packs/codebase-wiki/.belveth/SCHEMA.md) 为入口。编辑其链接的流程和目录契约、`.belveth/frontmatter.yml` 中的简短说明，以及 `.belveth/templates/` 下的起始模板。Pack 相对路径映射到 `content.dir`，seed 原样复制文件字节，包括隐藏目录资源，不需要内容注册表或模板引擎。重新打包 CLI 后交付修改；再次运行 seed 仍保留项目已有文件。

<a id="configure-checks"></a>

## 配置

```yaml
checks: [docs, wiki, notes, i18n]
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".agents/config/schemas/module.schema.json"
```

保存到 `.agents/config/config.yml`。没有领域约束时省略 `schemas`。匹配模式针对内容相对路径，不含扩展名；Schema 文件相对项目根。多个匹配 Schema 共同生效。支持单文件内引用，不加载网络或跨文件引用。

项目默认使用调用目录，不向上查找。其他路径相对项目根。`content.dir` 必须解析为项目内且位于工具资源之外的非根子目录。解析到项目根的值（包括 `.` 或 `docs/..`）会退出 2。已有根目录配置需要显式将知识移到选定子目录，并修改配置和链接；seed 不搬迁内容。新项目 seed 必须指定 `--pack codebase-wiki`；Pack 与配置冲突时报错。lint 必须有配置，可指定项目相对的文件或目录。只运行声明的检查；未知检查、空集合或缺少必需配置均失败。局部配对检查展开完整配对，归档完整性仍全局检查。未选择 Wiki 时无须 content 或 pack。

Wiki 检查执行 OKF、匹配的项目 Schema 与 Markdown 格式检查。项目内 `.gitignore` 和根目录 `.belvethignore` 同时约束扫描及显式目标。隐藏的契约、流程、目录说明和模板属于工具资源，不参与知识 lint。排除隐藏目录、`node_modules`、符号链接及 Skill 目录；显式符号链接被拒绝。MDX 作为 OKF 文档问题报告，空范围属于执行失败。

最近的 Markdownlint 数据配置控制文档。支持 JSON、JSONC、YAML、`.markdownlintrc` 及项目内 `extends`，拒绝 JavaScript 配置。默认格式规则与上游一致，关闭行长度检查；原生配置可以覆盖它们。

<a id="configuration-layout"></a>

### 宿主维护清单

选定领域读取下列项目相对文件，其中的内容路径仍相对宿主根目录。

| 文件 | 职责 |
|---|---|
| [.agents/config/docs/markdown-scope.manifest.json](assets/.agents/config/docs/markdown-scope.manifest.json) | Markdown 扫描范围与排除项 |
| [.agents/config/docs/doc-budgets.manifest.json](assets/.agents/config/docs/doc-budgets.manifest.json) | 指定文档的字数上限 |
| [.agents/config/i18n/translation-pairing.manifest.json](assets/.agents/config/i18n/translation-pairing.manifest.json) | 双语范围、例外与可选简报术语 |

将已有根 `.belveth/` 配置迁入 `.agents/config/`：保留 config.yml、公共 SCHEMA.md 和项目自定义 schemas；docs、i18n 清单放到上表对应位置。仍在 `.belveth/legacy/` 的清单直接归入对应领域。保留自定义纳入、忽略、例外、预算、术语和 Schema 映射。配置值仍相对项目根目录；映射指向已移动 Schema 时，同步更新路径。先审查并合并每个目标冲突，再移除旧副本；不能用模板覆盖宿主设置。核对全部内容归属后再移除旧根目录。Wiki 内部的 `.belveth/` 契约与模板，以及根 `.belvethignore` 保留原路径。

同步更新采用的文档、Skills 与根指令。根 AGENTS.md 统一维护任务方法、事实归属与实际检查命令。seed 保留已有文件，不修复旧链接，也不合并根指令；它不创建单独的 .agents/README。已采用该导航的宿主先迁移有效的自定义指引并修复入站链接，再整体移除英文、中文与配对记录。只移除其专属扫描与配对条目，保留其他范围、确认记录与冻结历史。这些设置由 CLI 解释，放入该目录不代表所有 Agent 通用的配置标准。

保留文档 sidecar、Git 历史、确认对象与冻结 Notes。仅移动配置无需重新确认配对；编辑过的双语文档须审查后才确认。配置移动与已审查链接一起暂存，`bv i18n check --cached <pair>` 从索引读取新清单。普通 clone 通过既有历史恢复已提交的确认正文。Git driver 注册仍须显式执行；更新采用的路径引用，并按[合并驱动流程](src/i18n/merge-setup.zh.md)验证。

运行 `bv lint`；选定 i18n 时再运行 `bv i18n check <pair>`。初始化前审查 `bv seed --dry-run`。seed 与 lint 拒绝仍存在根 `.belveth/` 的项目，包括新旧位置并存与仅选择 Wiki 的情况；初始化不会在此情况下写入。检查只读取新位置，不回退旧文件。仅选择 Wiki 的宿主会获得其配置、公共契约与 Pack，不交付 Skills、Notes 或共享文档规则。

## 专项操作

| 命令 | 范围与写入 |
|---|---|
| `bv i18n check [pairs...]` | 只读；`--cached` 要求路径并读取暂存区，`--list` 仅全量查询且不因漂移失败 |
| `bv i18n confirm <pairs...>` 或 `--all` | 只在审查后写确认记录与必要 Git 快照，不翻译或证明语义正确 |
| `bv i18n brief [pairs...]` | 输出双向差异和恢复基线；`--apply` 仅拼接符合约束的代码块，不确认配对 |
| `bv i18n merge` | Git 四参数协议；`--probe` 检查运行时，`--resolve` 仅解决可证明安全的索引记录 |
| `bv i18n check-prompt` | 检查宿主模板与包内固定示例；`--snapshot` 输出渲染请求和记录响应，不调用模型 |
| `bv notes seal --base <commit>` | 显式可信变更前基线；保护旧封存，只追加准备好的新记录 |
| `bv docs budgets --list` | 只读预算报告，不因超额失败 |

日常检查用 `bv lint`；采用翻译提示词的项目额外运行 `bv i18n check-prompt`。归档检查可用 `bv lint --base <commit>` 或兼容的 `DSH_ARCHIVE_BASE_REF`，命令行优先；CI 必须提供可信基线。依赖 Git 的操作要求 `--project` 指向工作树根。撤销检查仍需遵循 Notes/i18n 退出规则，不意味着可以删除历史。

<a id="validation"></a>

## 结果与验证

包内保留运行源码、CLI 资源和来源声明。仓库测试、其清理辅助脚本与预期快照归开发检出，不随包交付。[翻译提示词样例](src/i18n/fixtures/translation-prompt/)是安装后提示词检查的输入，继续随包保留。以下开发命令从源码工作区运行。

退出 `0` 表示完成且无问题，`1` 表示文档问题，`2` 表示配置或执行失败；seed 不使用 `1`。lint 只读。`--json` 输出单个对象，包含状态、诊断、失败和实际执行范围；诊断行列从一开始。部分完成不能通过。

运行 `pnpm --filter @belveth/cli lint` 做类型检查，运行 `pnpm --filter @belveth/cli test` 做规则与 CLI 测试；test 先构建当前源码。`pnpm --filter @belveth/cli test:acceptance:wiki-package` 在临时目录打包并安装真实 tarball，再验证安装资源字节与 Markdown 链接、默认和嵌套内容根、文件保护、seed 和 lint，不链接工作区依赖。这些检查不证明 Agent 阅读行为或事实质量；它们需要观察实际阅读与维护演练。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm --filter @belveth/cli pack --pack-destination <dir>` 生成可分发安装包。

`pnpm --filter @belveth/cli test:all` 串联类型检查、工具回归和全部包级安装、Notes 与接入验收，将日志和 JSON 结果写入 `packages/cli/.artifacts/`。权限测试要求非 root Linux，其他环境显式跳过相关用例。完整入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2；权限用例跳过不算完整验收通过。

## 来源与许可

本包基于 Inkeep OpenKnowledge 的 `d167c0252601810781c408417c65b215ccee846f` 适配，采用 GPL-3.0-or-later。参见 [NOTICE](NOTICE) 与 [LICENSE](LICENSE)。该许可独立于仓库原有 MIT 材料。DSH 工具和资源保留 [MIT 来源声明](licenses/DSH-NOTICE.txt)及[原许可](licenses/DSH-MIT.txt)。不提供通用插件 API。旧 Node.js 22/MIT 包可从记录的整合前源版本复现，本分支维护 Node.js 24 CLI；本地留存产物和支持边界见仓库迁移记录。
