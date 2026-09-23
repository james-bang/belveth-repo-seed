# 独立 CLI 抽取验收

## 1 版本与范围

[第一阶段设计](../../../designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md)已实施并完成本轮必需验收，后续整合仍由总体设计跟踪。

本轮交付位于 [packages/cli](../../../../packages/cli/README.zh.md)，包名为 `@belveth/cli@0.1.0`，命令为 `bv seed` 与 `bv lint`。上游固定为 `inkeep/open-knowledge@d167c0252601810781c408417c65b215ccee846f`；目标仓库实施基线为 `d4f2cc564f382543271fc1a0f3fb528a188a16a6`，本轮实现尚未提交。原有脚本职责调整的工作区变更保持原样。

环境为 Linux、Node.js `v24.15.0`、pnpm `11.7.0`。源文件、目标及排除的分发清单见[来源映射](source-map.json)，实际安装依赖见[依赖树](installed-dependencies.json)。CLI 包保留 GPL-3.0-or-later、上游 LICENSE 和 NOTICE，并包含对应 TypeScript 源码；根仓库已有许可未改写。

## 2 命令与规则验证

`pnpm run lint` 同时检查原工具和 CLI，结果通过。`pnpm run test:tools` 包含原有 14 个测试文件、313 项测试，以及新 CLI 的 15 项测试，均通过；[原始输出](workspace-tools.log)保留实际结果。两个随包 Skills 通过 skill-creator 的格式检查。`pnpm run test:docs` 全部通过，包含 170 份 Markdown、46 组双语配对、来源哈希与补丁、模块归属及 Notes 检查；[原始文档检查输出](workspace-docs.log)保留执行结果。

| 验证范围 | 实际观察 |
|---|---|
| 初始化与保护 | 预览不写入；重复 seed 保留正文、配置及整套同名 Skill；文件类型冲突在写入前失败 |
| 写入故障 | 只读目录触发写入失败，返回已创建及尚未创建目标；修复权限后重跑补齐，旧文件保留 |
| 路径与扫描 | 越界、悬空符号链接、空范围显式失败；显式文件服从 ignore；嵌套 ignore 例外有效；Skill 资源排除 |
| OKF 与 YAML | 类型字段位置、根索引版本类型、Wiki 链接、日志倒序、索引结构和保留文件名均有负例；错误／重复键／非映射／未闭合 YAML 为文档问题 |
| 领域 Schema | 无自定义 Schema 可用；扩展名无关的范围、多 Schema 共同约束、子集检查、缺失资源、错误引用、错误 glob 与未命中映射均验证 |
| Markdown 配置 | 最近数据配置、项目内 extends、JSONC 与 YAML 可用；可执行配置被拒绝，未执行其中代码 |
| 规则异常 | 注入 OKF 规则异常，验证不被上游包装吞掉，也不被当成普通文档告警 |
| 输出与只读 | CLI 子进程输出单个可解析 JSON、使用预期退出码；lint 前后文件快照一致 |

仓库外首次检查发现上游 stub 的 Frontmatter title 与一级标题触发 MD025，原始[发现输出](seed-lint.json)保留。目标保留标题元数据并移除重复一级标题，新增“seed 后立即 lint”的回归断言。最终初始骨架检查见[pristine-lint.json](pristine-lint.json)：2 份文档通过，规则未被关闭。

## 3 独立安装

使用 `pnpm --filter @belveth/cli pack --pack-destination /tmp/repo-seed-run-90b856f8e5` 打包，再以 npm 安装到该临时目录下的 tools，使用安装后的 `node_modules/.bin/bv` 执行。本地路径不是交付后的运行依赖。

[汇总](summary.json)记录最终 tarball SHA-256、38 个包内文件、103 个去重安装包名和检查结果；[包内文件哈希](installed-package-hashes.json)可逐文件核对。安装依赖中没有完整 OpenKnowledge core/server、MCP SDK、Hono、Yjs 或 Hocuspocus，入口没有源码工作区绝对路径。所有 CLI 调用均结束，没有创建服务生命周期或服务锁。

发布包包含独立运行代码、Wiki／OKF 方法、源码、构建脚本、配置、许可与使用说明。上游 Skill 分发 `plugin.json` 无本地消费者，已排除；这不是通用插件运行机制的实现。本轮只验证本地 tarball，未发布 npm。

## 4 实际 Agent 生成与刷新

验收宿主是隔离克隆的真实 belveth-repo-seed 历史源码；按本任务授权自行选取一个有确定前后变化的窄场景。读者／深度为 `internal/tour`，覆盖 `scripts/markdown/verify-md-links.ts` 及直接相关的解析、扫描代码；不描述整个仓库。页面清单为 OVERVIEW、一个架构页、一个流程页和日志，不要求补齐空 modules/concepts/guides。

Agent 实际读取安装的 Wiki Skill、目录说明及模板，调查源代码，按模板章节编写正文并删除模板身份。源代码不依赖目标 CLI 执行，也未把旧链接检查器集成进 CLI。

| 阶段 | 操作与结果 |
|---|---|
| 生成 | 源码提交 `1d0daa4717c1645e218569a80032e58f213a8a00`；调查相对目标、锚点缓存、外部链接排除与扫描范围，编写导航、架构和流程 |
| 生成核对 | 核对页面本地引用目标、导航覆盖与源码职责；[写入完成标记前](generate-prestamp.json)检查通过，随后记录 profile、真实源码提交与日志，[最终检查](generate-final.json)4 份文档通过 |
| 源码变化 | 切换到真实提交 `fd1e3fd4749f398ddd727e2b4200604f0896c914`，读取[实际 diff](source-change.diff)：缺失链接新增“已声明的可选能力引用且能力入口缺失”例外 |
| 刷新 | 更新架构与流程对缺失目标的描述，保留仍成立的锚点和外部 URL 边界；[写入完成标记前](refresh-prestamp.json)通过后，更新 source_commit 并在日志顶部新增条目，旧生成条目字节保留 |
| 最终复核 | [刷新结果](refresh-final.json)和[最终安装包检查](final-installed-lint.json)均为 4 份文档通过；实际记录 ran 类别，无执行失败 |

生成页与刷新页以 `.md.txt` 保存原始快照，避免把历史样例当作当前文档扫描：[生成首页](generated/OVERVIEW.md.txt)、[生成架构](generated/architecture/link-checker.md.txt)、[生成流程](generated/flows/check-links.md.txt)、[生成日志](generated/log.md.txt)；[刷新首页](refreshed/OVERVIEW.md.txt)、[刷新架构](refreshed/architecture/link-checker.md.txt)、[刷新流程](refreshed/flows/check-links.md.txt)、[刷新日志](refreshed/log.md.txt)。

## 5 覆盖边界

本轮是当前 Agent 的实际执行，不是独立模型的盲测。生成／刷新覆盖 internal/tour；未演练 public、standard、exhaustive 的完整内容规模。图示做了源码检查，未使用渲染器。相对引用的文件存在性与导航由本轮核对，不能解释为 CLI 已提供链接图谱、外部 URL 校验或内容真实性证明。

验收源码使用已提交版本，未纳入原仓库未提交变更；Wiki 自身的未提交文件不冒充源码变化。未在公开服务部署，没有模型调用、后台服务或自动索引生成。专项插件、现有方法整合与旧工具替代均不在本轮交付范围。
