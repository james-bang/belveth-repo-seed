# BelVeth Repo Seed v2 设计与 DSH 1:1 包映射

**状态**：v2 主线定稿（旧版冻结于 `legacy/v0.1` 分支，提交 `207897c`）
**上游基线**：`deepseek-ai/deepseek-harness` 提交 `a27af8b2726eccfcbdbffc1c79b5100248bb81bc`（`dsh-v0.4.0-rc.1`）
**许可**：纯 MIT（移除 v0.1 中的 OpenKnowledge `okf` / `wiki` 及 GPL 代码，保留 DSH MIT 来源署名于 [NOTICE](../../NOTICE)）

## 1. 产品定义

Repo Seed 是把 DeepSeek Harness（DSH）经过验证的仓库工程体系去掉产品专有耦合后，按 DSH 自身 `packages/<group>/<pkg>/` 能力族与 `packages/bundle/` 组合包规范拆包发布的通用工具，同时具备两项能力：

1. **持续同步 DSH**：通过 `scripts/dsh-watchlist.yaml` 与 `scripts/sync-dsh.ts` 精确追踪 DSH 的指令、Skill（含外链正文）、写作模板、检查 ID、检查组合、本地钩子与工作流变更；绝不锁定本仓输出文件哈希。
2. **迁移到任意软件仓库**：目标仓库按需安装组合包或单个能力包，沿用宿主自己的语言、命令、目录、ADR 和测试工具；单包 Python / Rust / Go 仓库默认只接入短入口、任务指引、真实命令与反例验收，不强加 `pnpm`、多包目录、空目录或 CI。

## 2. 命名与目录铁律

- **两层包目录**：遵循 DSH `packages/README.md` 与 `docs/cookbook/adding-a-package.md` 规范，一级目录 `packages/<group>/` 是纯容器（仅含 `README.md` 索引，无 `package.json` 或源码），具体包严格位于 `packages/<group>/<pkg>/`。
- **Skill 命名**：全部保留 DSH 原名后缀，统一加 `seed-` 前缀（如 `seed-code-review`、`seed-pre-push-checks`、`seed-doc-writing`、`seed-trim-cot-leakage`、`seed-archive-agent-notes`、`seed-agent-experience`）。
- **维护脚本归 `scripts/`**：`sync-dsh.ts` 与 `dsh-watchlist.yaml` 是 Repo Seed 仓内维护工具，不放进运行时 `packages/`。
- **单套极简依赖**：仅允许 `yaml`、`zod`、`mdast-util-from-markdown`、`micromark-extension-gfm`、`commander`、`picomatch`，禁止多套解析器并存。

## 3. 包目录与 DSH 1:1 映射

带 `*` 的 6 个包由 `packages/bundle/default` 默认组合，其余按需包在有真实宿主验证需求时按切片落地。

### 结构组（沿用 DSH）

| 包路径 | 职责 |
|---|---|
| `packages/core/cli` | CLI 命令编排（`init` / `add` / `upgrade` / `lint` / `gates` / `wire` / `change-scope` / `doctor`） |
| `packages/core/adoption` | 宿主只读探测、配置与 lockfile、托管区/槽位区/宿主自有区三区无冲突升级、Hook 与 CI 非破坏接线（`wire`） |
| `packages/util/git` | 沙箱安全 Git 执行封装（`adoption` 与 `gates` 共用，关闭无输入 stdin、私有 FD 传字节） |
| `packages/util/markdown` | 统一 `mdast` 解析与中英文兼容篇幅计数（`instructions` 与 `docs` 共用） |
| `packages/test-support/evals` | 异构宿主夹具（Python CLI、多模块服务、Web 应用）与 Fresh-Agent A/B 对照运行器 |

### 9 个能力族

| 能力组 / 包 | 默认 | 1:1 对应的 DSH 目录与文件 | 1:1 对应的 Skill | 1:1 对应的检查 ID |
|---|:---:|---|---|---|
| `instructions/root` | * | `AGENTS.md`、`CLAUDE.md` / `.claude/skills` 软链、`scripts/doc-budgets.manifest.json` | 无 | `doc-budgets` |
| `docs/conventions` | * | `docs/AGENTS.md`、`docs/development.md`、`docs/cookbook/` 骨架 | `seed-doc-writing`、`seed-prose-standard`、`seed-trim-cot-leakage`；可选公开内容 `seed-public-content-check` | `markdown-links`、`doc-refs`、`doc-standard-tests` |
| `docs/i18n` | | `docs/i18n/`、`lefthook.yml` 暂存双语配对钩子 | `seed-translate-docs` | `translation-pairing`、`translation-prompt` |
| `docs/site` | | `website/AGENTS.md`、`scripts/gen-*.ts`、`docs-pages.yml`、`build-preview-cloudflare.yml` | 无 | `docs-site-build`、`docs-site-projection`、`windows-site`（示例/类型/图/目录检查按文档对象启用：`doc-typecheck`、`type-equivalence`、`doc-graphs`、`cli-help`、`mermaid`、`markdown-wrap`、`export-jsdoc`、`tool-catalog`、`config-catalog`、`plugin-packages`） |
| `memory/notes` | * | `.agents/notes/`（`README.md` + 3 份 `AGENTS.md` + 四状态目录；支持复用宿主已有 ADR） | `seed-archive-agent-notes` | `agent-note-classification`、`agent-note-format`、`archived-agent-notes` |
| `memory/postmortem` | | `docs/postmortem/` 复盘模板与回归拦截约定 | 无 | 无 |
| `engineering/guidelines` | * | `docs/core-guidelines/`（通用）、`docs/defensive-patterns/`（通用）、`packages/web/AGENTS.md`（带凭据外部请求规则） | `seed-error-handling` | `lint`、`empty-catch`、`no-new-deprecated-api-uses`（按语言可选：`typecheck`、`duplication`、`no-unknown-casts`、`no-nested-ternary`、`no-top-level-await`、`typed-errors`、`no-bare-dispatcher`、`typescript-compiler`） |
| `engineering/review` | * | `docs/cookbook/maintaining-dsh-code-review.md`（评审意见沉淀回流） | `seed-code-review`、`seed-find-simplifications`、`seed-speed-up-perf` | 无（消费 `guidelines` 与 `change-scope`） |
| `engineering/agent-tools` | | `packages/preset/agent-preset/skills/dsh-doc/references/tool-design.md`、`docs/core-guidelines/` 提示词分区 | `seed-agent-experience` | `skill-invocation-metadata`（注明上游实测 0 对，不计默认覆盖） |
| `engineering/persistence` | | `persistence-change.md`、`persistence-format.md`、`persistence-release.md` | 无 | `persistence-catalog`、`persistence-changes`、`persistence-releases` |
| `verification/gates` | * | `docs/testing.md`、`scripts/AGENTS.md`、`apps/cli/tests/profiles/AGENTS.md`、`scripts/change-scope.ts`（唯一归属）、`scripts/run-gates.ts` + `.spec.ts`、`lefthook.yml` 适配 | `seed-pre-push-checks`、`seed-ci-test-reliability` | `test`、`unit`、`expected-output`、`built-bin-smoke`（按需：`coverage`、`coverage-exempt-heavy`） |
| `verification/snapshots` | | `snapshots/AGENTS.md`、`workspace.expected/` 独立期望保护 | 无 | `snapshot`、`web-snapshot` |
| `verification/benchmarks` | | `benchmarks/AGENTS.md` | 无（性能优化流程由 `engineering/review` 中的 `seed-speed-up-perf` 触发） | `bench` |
| `monorepo/workspace` | | `packages/AGENTS.md`、`packages/README.md`、`packages/experimental/AGENTS.md`、`docs/cookbook/adding-a-package.md`、`docs/subsystems/`、4 份 `package-*.md` 模板 | 无 | `doc-ownership`、`package-readme-summaries`、`package-readme-limitations`、`package-readme-model-experience`、`subsystem-pages`、`package-dependencies`、`package-paths`、`package-meta`、`locale-metadata`、`dsh-package-licenses`、`constraints`、`runtime-closure`、`application-entrypoints`、`default-product-isolation`、`product-use`、`optional-dependency-imports`、`tsconfig-paths`、`node-next-types` |
| `ui/client-ux` | | `packages/client/AGENTS.md`、前端规范与客户端防错 | `seed-client-ui-ux`、`seed-responsive-ui`、`seed-record-browser-gif` | `build:web`、`client-domain-graph`、`client-package-consumer-types`、`client-packages`、`client-ui-i18n`、`client-route-resolution`、`client-catalog`、`css-selectors`、`theme-attributes`、`locale-dictionaries` |
| `collaboration/github` | | `.github/AGENTS.md`、`.github/pull_request_template.md`、`.github/issue-management/`、`.github/dependabot.yml`、`ci.yml` + `ci-workflow.spec.ts`、`pr-check-*`、`issue-*`、`stale-pull-requests`、`scripts/review-workbench/` | `seed-pr-description`、`seed-merging-stacked-prs` | `approval-policy`、`issue-management`、`stale-pull-requests` |
| `release/packaging` | | `docs/upgrade-guide/`、`upgrade-guide.md`、`scripts/release/verify-packed-install.ts`、`release.yml`、`release-publish.yml`、`python-release.yml`、`.gitlab-ci.yml`、多平台打包工作流 | `seed-create-upgrade-guide` | `upgrade-guides`、`build`、`publint`、`source-compat-smokes`、`node-compat`、`windows-build`、`electron-install`、`installer-locales` |
| `release/vendor` | | `vendor/README.md`、`vendor/AGENTS.md`、`scripts/gen-third-party-notices.spec.ts`、`release-vendor*.yml`、vendor 钩子 | 无 | `rescope-vendor` |

### 用户组合包（`packages/bundle/`）

遵循 DSH `packages/bundle/` 的可叠加层设计：

| 组合包 | 激活内容 | 适用宿主 |
|---|---|---|
| `bundle/default` | `instructions/root`、`docs/conventions`、`memory/notes`、`engineering/guidelines`、`engineering/review`、`verification/gates` | 任意软件仓库默认安装 |
| `bundle/monorepo` | `monorepo/workspace` | 多包 / 大型多模块仓库 |
| `bundle/web` | `ui/client-ux` + `verification/snapshots`（Web 用例） | 前端 Web / 桌面客户端 |
| `bundle/oss-release` | `collaboration/github` + `release/packaging` + `docs/conventions` 公开内容选项 | 对外开源与发包项目 |

`memory/postmortem`、`docs/i18n`、`docs/site`、`engineering/agent-tools`、`engineering/persistence`、`verification/benchmarks`、`release/vendor` 均按需独立启用。

## 4. v2.0 实施进展（Waves 1–5 全部完成）

1. **切片 1–3（基础骨架与默认组合）**：极简 MIT 脚手架、`scripts/dsh-watchlist.yaml` + `scripts/sync-dsh.ts`、`core/{cli,adoption}`、`util/{git,markdown}`、`bundle/default`（6 个默认能力包）与 `test-support/evals`。
2. **Wave 1（默认闭环补硬）**：补齐 `doc-refs`、`doc-standard-tests`、`agent-note-format` 检查，新增 `repo-seed gates` 统一门禁编排（`fast`/`ci`/`full`）与 `repo-seed wire` 非破坏式 Hook（`lefthook`/`pre-commit`）及 GitHub Actions 接线，并完成真实 Codex Fresh-Agent A/B 实测。
3. **Wave 2–4（全量 18 能力包 + 4 组合包）**：实现全部 12 个按需包（`monorepo/workspace`、`collaboration/github`、`release/packaging`、`ui/client-ux`、`verification/snapshots`、`memory/postmortem`、`engineering/agent-tools`、`engineering/persistence`、`verification/benchmarks`、`docs/i18n`、`docs/site`、`release/vendor`）与 3 个叠加组合包（`bundle/monorepo`、`bundle/web`、`bundle/oss-release`），全量翻新 `dsh-watchlist.yaml` 状态并完成本仓 dogfooding。
4. **Wave 5（单文件原生二进制与发布流水线）**：新增 `scripts/build-sea.ts`（`pnpm run build:binary` 基于 esbuild JS API + Node `--build-sea` 产出零依赖单文件可执行程序，含 macOS ad-hoc 签名）与 `.github/workflows/{ci,release}.yml` 多平台发布工作流。

> 说明：`scripts/dsh-watchlist.yaml` 追踪 DSH 上游的 108 个检查 ID（含 20 个 `skip` 和 88 个 `track`），用于持续同步分流；其中跨语言通用项以 22 个内建检查编译进 `repo-seed lint`，其余语言/构建/平台专属检查通过 `repo-seed gates` 委托给宿主原生工具链或各包内的规则配方执行。
