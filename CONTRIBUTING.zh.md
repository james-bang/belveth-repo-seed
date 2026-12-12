# 为 BelVeth Repo Seed 贡献

[English](CONTRIBUTING.md) | 中文

## 摘要

在这里查阅怎样从源码构建 Repo Seed，以及怎样选择改动所需的检查。安装、配置和使用已发布的 CLI（命令行界面）请参阅[使用手册](docs/user/README.zh.md)。

- **报告问题。** 开一个 Issue，写清复现步骤、预期结果和实际结果。如果知道版本或提交，也请附上。
- **搭建开发环境。** 按[开发指南](#start)安装依赖并构建 CLI。
- **提交 PR（Pull Request）。** 运行[适用于本次改动的检查](#checks-and-scope)。在 PR 中说明改了什么、为什么改，以及跑了哪些检查。

遵循[社区行为准则](CODE_OF_CONDUCT.zh.md)。报告安全漏洞时按[安全政策](SECURITY.zh.md)操作，使用障碍的反馈方式见[无障碍说明](ACCESSIBILITY.zh.md)。

## 目录

- [开发源码检出](#start)
- [维护源码文档](#maintain-documents)
- [源码检查与范围](#checks-and-scope)
- [安装包验证](#package-validation)
- [测试归属与报告](#test-ownership)
- [新项目与全新 agent 会话](#fresh-agent)
- [独立接入验收](#acceptance-tests)

<a id="start"></a>

## 开发源码检出

使用 Node.js 24 及 packageManager 固定的 pnpm，从仓库根安装并检查：

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run test:docs
```

构建后使用 node dist/cli.js 调用源码 CLI，安装宿主使用 repo-seed。

源码检出在 docs/ 维护项目说明，在 .agents/notes/ 维护设计提案与决定，在 scripts/maintenance/ 维护工具。发布包不包含仓库专用文档、Notes、维护工具及根 AGENTS.md。根 references 和 Skills 下的各项链接到所属资产，直接编辑实际共享源。宿主实际配置和冻结 Notes 保留自身路径。

<a id="maintain-documents"></a>

## 维护源码文档

源码文档遵循[文档标准](modules/writing/assets/references/documentation-standard.zh.md)和[双语维护规则](modules/i18n/assets/references/i18n/maintenance.zh.md)。根 .agents/repo-seed-config.yml 选择本项目实际检查和源范围，modules/adoption/assets/repo-seed-config.yml 是宿主默认模板。确认改动配对前审查两种语言。冻结归档正文及出站链接保持不变。

需要用已安装的 CLI 演练时，参见[安装包验证](#package-validation)。

<a id="checks-and-scope"></a>

## 源码检查与范围

按改动可能影响的行为选择检查。在源码检出中运行下列命令。

| 改动对象 | 命令 | 检查范围 |
|---|---|---|
| 类型、文档或交付指引 | `pnpm run test:static` | 构建、文档检查、资源检查和 TypeScript 类型检查 |
| 模块规则或 golden 输出 | `pnpm run test:module` | `modules/*/tests/` 下的 Node 和 Vitest 测试 |
| CLI 行为、模块接线或维护工具 | `pnpm run test:integration` | `tests/` 下的 Node 和 Vitest 测试，含测试运行器 |
| 安装、配置或历史 | `pnpm run test:acceptance` | 安装包、工作区、模块组合、接入、Notes 和新项目 |
| 跨命令的用户旅程 | `pnpm run test:journeys` | 脚本在同一个新项目中修改文件并调用已安装的 CLI |
| 新 agent（智能体）能否用交付指引完成任务 | `pnpm run test:agent` | [在全新 Codex 会话里执行同一项目的任务](#fresh-agent) |

`pnpm run test:tools` 构建一次并运行两组源码测试。`pnpm run test:domains` 只在两棵目录树中运行 Vitest。CI 提供可信的改动前基线 `DSH_ARCHIVE_BASE_REF`。保留归档祖先和配对快照 refs。仓库专用退出检查仍归 `scripts/maintenance/`。

`pnpm run test:all` 构建一次 CLI，并行运行确定性检查，不调用模型。包安装、Notes、接入和新项目验收共用打包后的 CLI。整仓和模块裁剪验收分别在各自副本中构建，验证恢复及已安装模块组合的变化。各项耗时、日志和 JSON 结果写入 `.artifacts/`。入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2。测试跳过或接入仅运行部分用例时，全量结果记为 `uncovered`。权限测试要求非 root Linux。

PR 仅修改符合分流条件的项目文档和配对记录时，CI 运行文档检查组。在本地运行 `node tests/acceptance/all.ts --group docs` 可构建 CLI 并验证该组。超出此范围的改动和推送到 `main` 的改动运行全部检查组。

包维护者运行 `pnpm run test:acceptance:notes`，验证独立安装、生命周期、伪造及 clone。

<a id="package-validation"></a>

## 安装包验证

包内保留运行源码、CLI 资源和来源声明。仓库测试、其清理辅助脚本与预期快照归开发检出，不随包交付。[翻译提示词样例](modules/i18n/src/examples/translation-prompt)是安装后提示词检查的输入，继续随包保留。

`pnpm run test:acceptance:package` 在临时目录打包并安装真实 tarball，再验证安装资源字节与 Markdown 链接、默认和嵌套内容根、文件保护、init 和 lint，不链接工作区依赖。这些检查不证明 Agent 阅读行为或事实质量；它们需要观察实际阅读与维护演练。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm pack --pack-destination <dir>` 生成可分发安装包。

### 手工验证安装包

维护者安装工作区依赖后，可通过 `pnpm pack --pack-destination /tmp/belveth-package` 构建安装 tarball。

全局安装 tarball，再到有 Git 基线的测试仓库中运行 `repo-seed init` 和 `repo-seed lint`。

```sh
npm install -g /tmp/belveth-package/belveth-repo-seed-0.1.2.tgz
```

<a id="test-ownership"></a>

## 测试归属与报告

测试、样例、权限辅助文件及 golden 输出归源码检出。Node 在 tests 和 modules/*/tests 中发现 *.test.ts，Vitest 在相同目录中发现 *.spec.ts，TypeScript 同时检查源码、测试及维护工具。测试按模块归属组织，跨领域命令测试归 tests/cli，验收归 tests/acceptance。依赖检查约束导入方向，包括没有导入的文件。i18n 清理辅助文件服务其测试消费方，移除样例前先解除别名，没有独立命令。

提示词快照测试将完整 CLI 请求/响应输出与仅留仓库的 golden JSON 比较。随包交付的八份提示词样例是另一组运行输入，由安装后的检查器读取；其路径与字节须保留。打包验收对照安装后的源码/资源，拒绝纯测试材料。整仓验收覆盖独立检出与普通 clone 恢复。

报告记录开始时间、源码提交、工作区脏状态和实际演练范围。.artifacts 下每个固定文件名以原子方式替换其上一份完整报告。验收自有临时树包含包、材料与宿主，成功时移除，失败时保留并报告位置，包括准备阶段失败。权限跳过与缺少测试汇总仍属于未覆盖。

<a id="fresh-agent"></a>

## 新项目与全新 agent 会话

在 Linux 上运行 `pnpm run test:journeys`，需要 Git、npm 和已缓存或可下载的依赖。运行器把当前源码打出的包安装到临时目录，新建一个仓库发货项目。它预览接入、保留宿主规则、修复安装指引的断链并记录路由决定。新克隆必须按这条决定配置夜间导出，同时保留预览路由。运行器会实际执行两条路由。

项目随后增加 Wiki 和双语维护，保留定制的 skill。验收检查 Wiki 导航、源码依据和批量上限变化后的刷新，发现翻译漂移，确认审阅过的配对，封存退役决定，并在新克隆里拒绝篡改。已发布版本的升级路径由 `pnpm run test:acceptance:package` 验证。退出与重新采用见[接入矩阵](#acceptance-tests)。

修改提示词、任务入口或交接指引时，单独运行 `pnpm run test:agent`。使用 Linux、npm 和已登录的 Codex CLI。客户端需能访问模型，并支持 `exec --ephemeral` 和 `--ignore-user-config`。运行会消耗模型额度。每项任务都使用关闭记忆的全新会话。Codex 只读预览 Docs 接入、修复链接、写决定并配置导出。它还会审阅定制的 skill、编写和刷新 Wiki、更新中文数字，并查找只在 Wiki 里出现的联系方式。运行器负责安装、提交、确认配对、封存和独立复核。请将会话日志保留在本地。

对照 `.artifacts/journeys.json` 和 `.artifacts/agent.json`。失败时查看停在哪一步，并检查保留的项目。会话不可用或未完成时，运行结果为未覆盖。即使文件已通过运行器复核，也要查看 `gitBlockedIn` 中的 Git 权限问题和 `sessions` 中的会话命令失败情况。只有实际调用模型的结果能说明 agent 的表现。

交接时两个克隆保留生成的根指引，另两个移除该指引。四个克隆使用相同的任务、代码和决定。在 `entryEffect` 中查看两组答对的次数，在 `handoffs` 中核对每次结果和改动路径。结果持平表示在这项任务上未观察到优势。仍需结合上下文审阅决定理由、Wiki 事实和翻译。这几次试跑无法证明普遍效果或人类用户的使用体验。

<a id="acceptance-tests"></a>

## 独立接入验收

pnpm run test:acceptance:adoption 在新建和已有 Python 仓库中安装真实 tarball，复制选定且已适配的资源，不复制工具源码或 node_modules，创建宿主锁文件，核验交付字节、未选择能力、宿主事实、业务命令及 Git 历史。矩阵覆盖公共基础、i18n、单语/双语 Notes、完整组合及空 Notes。需要 Python 3、Git、Node、pnpm 及软件源/store 中可用的依赖，不演练已退役文档套件。

每种组合保留正常聚合与保护检查。代表性的 public/full 宿主演练链接、换行、预算及禁用检查器负例，full 宿主另测配对漂移。Notes/i18n 分支保留自身范围与生命周期检查。负对照修改并恢复安装后的 bundle，要求指定的公开诊断。窄范围 Note 格式案例仍归单元测试。生命周期分支记录保留绑定、文件身份、可信基线与 Git 配置，覆盖拒绝、替换、退役、退出、重新采用及恢复。代表性的最终状态使用普通 clone 与冻结安装；退出能力的 Python 宿主运行自身业务检查。

默认运行全部用例。缓存为空时，首个宿主可以下载依赖，随后独立宿主并行运行。每个双语 Notes 用例分别从已接入的宿主克隆副本，验证维护、退出双语和历史保护。SEED_ADOPTION_CASES 选择点名的定向用例，例如 new-i18n,existing-i18n。过滤后的报告覆盖选定用例。结果覆盖 .artifacts/adoption-acceptance.json，保留 stdout、stderr、预期/实际退出码、生命周期身份及前后状态。预期失败属于有效结果。真实宿主退出前提归 scripts/maintenance/README.md。脚本化验收不证明 Agent 读取、翻译质量、任意配置合并、发布或远端 CI，语义审查仍需判断持续义务。
