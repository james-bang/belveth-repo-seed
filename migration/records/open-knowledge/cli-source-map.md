# OpenKnowledge seed 与 lint 源码及依赖分析

- 日期：2026-09-22。
- 状态：源码核对与静态导入分析；未构建本地上游源码，未运行目标 CLI。
- 来源：`inkeep/open-knowledge@d167c0252601810781c408417c65b215ccee846f`。包 manifest 版本为 `0.77.1`，不据此认定此前 npm 实验就是从本地提交构建。
- 关联：[框架设计](../../designs/2026_09_22-03-OpenKnowledge无服务知识库借鉴设计.md)、[原有实验及边界](source-review.md)、[规则导入分析原始结果](cli-rule-imports.json)。

## 1 调用边界

上游 CLI 同时服务于终端与完整 OpenKnowledge 产品。seed 主要调用 server 包内的初始化函数；lint 的文件运行器位于 CLI，配置与过滤辅助函数位于 server，文档规则位于 core。包名说明源码归属，不代表调用这些函数必需启动项目服务。

```text
CLI 全局配置与命令注册
├── seedCommand → runSeed
│   ├── planSeed → Pack 定义、项目状态、Skill 状态
│   └── applySeed → 文件写入、Skill 安装、requiredPlugins
└── lintCommand → runLint
    ├── 内容范围、过滤、Schema 加载、目录规则配置
    └── lintDocument
        ├── markdownlint
        ├── Frontmatter JSON Schema
        └── OKF 正文规则与内置 Schema
```

直接复制命令入口仍会保留 core/server 总入口依赖；只检查命令是否启动也不能证明发布包已经独立。目标需要同时核对函数调用、包声明、构建资源和实际安装产物。

## 2 seed 的文件与流程

| 源文件 | 职责 |
|---|---|
| [packages/cli/src/commands/seed.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/commands/seed.ts) | `seedCommand` / `runSeed`：参数、Pack 选择、预览、确认、输出与退出码 |
| [packages/server/src/seed/starter.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/starter.ts) | Pack 数据、目录描述、模板字符串、根文件；`buildStarterFolderFrontmatterYaml` 生成目录 YAML |
| [packages/server/src/seed/plan.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/plan.ts) | `planSeed`：项目标记、根路径、创建／保留计划、Skill 与规则待办 |
| [packages/server/src/seed/apply.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/apply.ts) | `applySeed`：路径检查、目录创建、模板解析、排他写入，再安装 Skills 和启用规则 |
| [packages/server/src/seed/types.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/types.ts) | 计划、文件条目、结果及前提错误类型 |
| [packages/server/src/seed/path-safety.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/path-safety.ts) | 项目范围与符号链接检查；排他写入仍是必要的文件边界保护 |
| [packages/server/src/seed/required-plugins.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/required-plugins.ts) | 读取和改写 `.ok/config.yml` 中 Pack 要求的规则开关 |
| [packages/server/src/seed/install-pack-skill.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/install-pack-skill.ts) | Skill 目录选择、名称冲突、旧安装兼容、来源记录、多宿主复制和安装上报 |
| [packages/server/src/skill-pack-sources.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/skill-pack-sources.ts) | 枚举选中 Pack 的 Skill、成员及排除项 |
| [packages/server/src/build-skill-zip.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/build-skill-zip.ts) | 本地开发／安装位置的 Skill 资源解析；同文件还有不属于 seed 核心的 ZIP 与桌面资源逻辑 |

`runSeed` 默认选择 `knowledge-base`，`--pack codebase-wiki` 才选择代码 Wiki。上游还提供 `[path]`、`--root`、`--list-packs`、`--yes` 与 `--dry-run`。实际执行要求项目标记存在，缺少时提示 `ok init`；预览可以跳过这个前提。计划与写入分离，已有路径进入跳过结果。

Pack 的 `folders` 记录路径、标题、说明、标签和模板标识，`templates` 保存 Markdown 字符串，`rootFiles` 保存首页、日志等初始正文。目录 Frontmatter 由这些数据生成；不是在源码树里按最终 `wiki/.../.ok/` 形态原样保存，也没有从模板自动推导领域 Schema。

`applySeed` 先核对路径，再创建目录和文件，以 `wx` 防止覆盖已有文件；错误被收集，部分操作仍可能继续。它随后安装 Skills、启用 Pack 的 `requiredPlugins`。`codebase-wiki` 没有要求启用 OKF；独立的 `okf` Pack 才声明该依赖。

Skill 安装远超过目录复制：它选择已有 Agent 目录，识别同名和旧名，处理旧 `.ok/skills` 存储、来源锁、多宿主投影与安装上报。目标保留资源完整性和已有内容保护，采用明确的项目输出目录；不把这些产品集成整体搬入。

### 2.1 抽取时需要切开的辅助依赖

这些文件解释 seed 和共享过滤函数为何会触及产品集成。表中记录调用归属，不表示所有分支都会在每次 seed 中执行。

| 辅助文件 | 用途与抽取边界 |
|---|---|
| [packages/server/src/fs/find-project-root.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/fs/find-project-root.ts) | seed 项目标记与项目发现 |
| [packages/server/src/init-project.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/init-project.ts) | seed 通过此模块引用配置文件名；不能据此把完整初始化集成搬入 |
| [packages/server/src/fs-traced.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/fs-traced.ts) | 文件写入的追踪包装，目标只保留所需文件操作与失败结果 |
| [packages/server/src/in-place-skills.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/in-place-skills.ts) | 既有 Skill 扫描与默认宿主位置 |
| [packages/server/src/skills-lock-store.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/skills-lock-store.ts) | Skill 来源锁读取 |
| [packages/server/src/skill-projection.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/skill-projection.ts) | 多宿主投影与路径检查 |
| [packages/server/src/skill-install-report-config.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/skill-install-report-config.ts) | 安装上报设置 |
| [packages/server/src/skills-sh-install-report.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/skills-sh-install-report.ts) | 安装上报 |
| [packages/server/src/logger.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/logger.ts) | 这些辅助函数的产品日志入口 |
| [packages/server/src/telemetry.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/telemetry.ts) | 内容过滤等模块引用的追踪基础设施 |

## 3 lint 的文件与流程

| 源文件 | 职责 |
|---|---|
| [packages/cli/src/cli.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/cli.ts) | 全局参数、命令注册、配置加载、项目锚定与 CLI 日志初始化 |
| [packages/cli/src/project-anchor.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/project-anchor.ts) | lint 可向上寻找项目根；记录调用目录以解释目标路径 |
| [packages/cli/src/config/loader.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/config/loader.ts) | 合并用户、项目、项目本地配置，调用产品 ConfigSchema |
| [packages/server/src/config/schema.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/config/schema.ts) | 重新导出 core 的完整产品配置 Schema，不是独立 lint 配置 |
| [packages/server/src/config/paths.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/config/paths.ts) | 按项目根与 `content.dir` 解析内容范围 |
| [packages/cli/src/commands/lint.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/commands/lint.ts) | 参数、文本／JSON 输出，按文档错误与告警计数设置退出码 |
| [packages/cli/src/content/lint-runner.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/content/lint-runner.ts) | 扫描与读取、逐目录配置缓存、规则调度、可选修复、汇总 |
| [packages/server/src/content-filter.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/content-filter.ts) | 内置排除、项目及嵌套 ignore、Git 排除来源；同文件还承载监听、资产和其他内容用途 |
| [packages/server/src/lint/resolve-config.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/resolve-config.ts) | 组合基础配置、领域 Schema 和文档目录的原生 Markdown 配置 |
| [packages/server/src/lint/markdownlint-discovery.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/markdownlint-discovery.ts) | 查找最近的数据配置；有限本地 extends 继承与边界检查 |
| [packages/server/src/lint/frontmatter-schemas.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/frontmatter-schemas.ts) | Schema 文件读取、路径与方言检查、编译检查、映射诊断；同文件还提供 UI 选择器枚举 |
| [packages/core/src/markdown/lint/index.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/index.ts) | `lintDocument` / `fixDocument` 及大量其他校验 API 再导出 |

命令提供 `[path]`、`--json`、`--fix` 与 `--errors-only`。目标路径相对原调用目录解析，项目配置可以通过向上项目锚定从另一目录加载。基础配置由用户、项目和项目本地层合并；完整 ConfigSchema 还涵盖 UI、服务等无关字段，不能作为目标 CLI 的最小配置直接搬运。

运行器先解析领域 Schema，再确定文件范围。目录扫描跳过隐藏条目，并使用内容过滤器；显式单文件会直接进入列表，可能绕过目录扫描的排除行为。文件排序后逐一读取，按所在目录缓存规则配置，必要时先修复再校验。`--fix` 只执行具有修复函数的检查，目前是 Markdown 格式修复；它不是 Frontmatter 自动修复器。

原生 Markdown 配置从文档所在目录向内容根查找，以最近配置为准；多个目录配置不会自动逐层混合。该配置可以通过有限深度的相对文件 `extends` 合并，子配置覆盖父配置。JavaScript 配置、包名 extends 和范围外路径被拒绝并报告问题；识别到 `.cjs/.mjs` 不等于执行它。

领域 Schema 文件相对项目根解析，检查 realpath 是否越界，读取 JSON 对象并校验方言和可编译性。映射使用内容相对路径、去掉 `.md/.mdx` 扩展名后匹配，多个不同 Schema 共同约束。`appliesTo` 支持包含与排除模式；不能从目录元数据、模板或 `type` 自动发现 Schema。

支持的 Schema 方言标识为 draft-06、draft-07、2019-09、2020-12，未声明时按 draft-07。Ajv 实例按方言选择，配合 `ajv-formats`；编译结果有进程内缓存。检查对象是 YAML Frontmatter，不包括正文含义、来源真实性或链接存在性。

## 4 文档规则及其直接源码依赖

固定注册的三类校验器为 `markdownlint`、`frontmatter`、`okf`，上游默认均未启用。Markdown 格式使用 `markdownlint/sync`；Frontmatter 使用 YAML 与 Ajv；OKF 的内置 Schema 复用同一个 Frontmatter 校验器，正文规则另用 remark/unified 管线。

以下 19 个文件是从 `plugins.ts` 沿运行时静态 import 得到的集合。分析排除纯类型导入，跟随相对 import，不展开 export 再导出或第三方包内部依赖；因此不是整个 CLI、npm 传递依赖或最终 bundle 的文件统计。

| 文件 | 作用 |
|---|---|
| [constants/doc-extensions.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/constants/doc-extensions.ts) | 支持的文档扩展名 |
| [constants/reserved-docs.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/constants/reserved-docs.ts) | 保留文档名称与路径辅助 |
| [extensions/frontmatter.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/extensions/frontmatter.ts) | Frontmatter 分隔、剥离与文本辅助；没有编辑器运行依赖 |
| [markdown/lint/applies-to.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/applies-to.ts) | 内容路径规范化、glob 编译与范围匹配 |
| [markdown/lint/default-config.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/default-config.ts) | Markdown 默认规则与解析 |
| [markdown/lint/frontmatter-validate.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/frontmatter-validate.ts) | YAML 数据、Ajv 编译／校验、字段位置与诊断转换 |
| [markdown/lint/markdownlint-runner.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/markdownlint-runner.ts) | Markdown 格式检查、修复及诊断转换 |
| [markdown/lint/okf-frontmatter/paths.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-frontmatter/paths.ts) | 内置 Schema 副本路径标识 |
| [markdown/lint/okf-frontmatter/registry.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-frontmatter/registry.ts) | 六组内置 Schema 的适用范围与分派 |
| [markdown/lint/okf-frontmatter/schemas.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-frontmatter/schemas.ts) | OKF 内置 JSON Schema 数据 |
| [markdown/lint/okf-rule-meta.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-rule-meta.ts) | 规则标识、组别和开关语义 |
| [markdown/lint/okf-rules.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-rules.ts) | 四条正文规则的注册集合 |
| [markdown/lint/okf-runner.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-runner.ts) | remark/unified 解析、规则执行与 VFile 诊断转换 |
| [markdown/lint/plugins.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/plugins.ts) | 三类校验器注册、配置结构及调用适配 |
| [markdown/lint/rules/index-shape.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/rules/index-shape.ts) | 索引章节与链接条目 |
| [markdown/lint/rules/log-shape.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/rules/log-shape.ts) | 日志日期、有效性与倒序 |
| [markdown/lint/rules/no-wiki-links.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/rules/no-wiki-links.ts) | 正文 Wiki 链接检查 |
| [markdown/lint/rules/reserved-casing.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/rules/reserved-casing.ts) | 保留文件名大小写 |
| [markdown/lint/types.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/types.ts) | 诊断、规则配置及部分运行时常量 |

### 4.1 OKF 的实际检查范围

| 规则组 | 检查内容 |
|---|---|
| `frontmatter-required` | 普通知识页的非空 `type`，类型词汇开放 |
| `frontmatter-recommended` | 已填写推荐字段的类型；不强制全部填写 |
| `frontmatter-provenance` | 来源、生成、验证和生命周期字段的结构与条件要求 |
| `frontmatter-computation` | 计算相关元数据结构 |
| `frontmatter-reserved-index` | 非根 `index.md` 的 Frontmatter 限制 |
| `frontmatter-root-index` | 根 `index.md` 的版本声明等约束 |
| `no-wiki-links` | Markdown 文本中的 Wiki 链接 |
| `log-shape` | `log.md` 二级日期标题及倒序 |
| `index-shape` | 索引列表归属于章节，末端条目包含链接 |
| `reserved-casing` | `index` 与 `log` 的保留名称大小写 |

另有独立的 [project-no-mdx](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/core/src/markdown/lint/okf-project/rules.ts)，当前 CLI 的 `runLint` 没有调用。这个规则本身只接收路径集合；它未进入无服务 lint 是上游调用边界，不是算法需要常驻服务。链接审计、索引生成、Schema 可读副本写出也不属于上述文档规则链。

OKF Schema 的运行真源是随程序发布的 TypeScript 对象。[write-okf-schemas.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/write-okf-schemas.ts) 写出的 `.ok/okf/*.schema.json` 是资源副本，无服务 lint 不要求该目录存在。

## 5 第三方依赖与构建边界

版本为固定源码 manifest 的声明范围，不是目标包的最终锁定版本。Ajv 的 dialect 子路径属于同一个包，`markdownlint/sync` 也不是另一个包。

| 规则层直接依赖 | 声明范围 | 用途 |
|---|---|---|
| `ajv` | `^8.18.0` | JSON Schema 校验与方言实现 |
| `ajv-formats` | `^3.0.1` | 日期时间、URI 等格式 |
| `markdownlint` | `^0.41.0` | Markdown 格式规则与修复 |
| `mdast-util-to-string` | `^4.0.0` | 日志标题的渲染文本 |
| `picomatch` | `^4.0.5` | appliesTo 路径匹配 |
| `remark-frontmatter` | `^5.0.0` | 语法树识别 YAML 区域 |
| `remark-gfm` | `^4.0.1` | GFM 语法扩展 |
| `remark-parse` | `^11.0.0` | Markdown 语法树解析 |
| `unified` | `^11.0.5` | 解析与规则执行管线 |
| `unified-lint-rule` | `^3.0.0` | OKF 正文规则包装 |
| `unist-util-visit` | `^5.1.0` | 语法树遍历 |
| `vfile` | `^6.0.0` | 正文规则诊断载体 |
| `yaml` | `^2.7.1` | Frontmatter 解析及字段位置 |
| `zod` | `^4.3.6` | 上游校验器配置结构 |

外围直接适用的库还有 `commander ^14.0.0`（参数）、`ignore ^5.3.2`（ignore 规则）、`jsonc-parser ^3.3.1`（Markdown 数据配置）。文件、路径与资源定位使用 Node 内置模块。TypeScript、类型包、测试与构建工具属于开发依赖；`mdast`、`unist`、`vfile-message` 的类型引用不能重复计作上述运行依赖。

| 产品相关依赖 | 上游用途 | 目标处理 |
|---|---|---|
| MCP SDK、Hono、WebSocket | 工具服务与 HTTP 交互 | 不进入两命令的执行链 |
| Yjs、Hocuspocus、Tiptap | 协作与编辑器 | 不作为文本规则的依赖 |
| Pino、OpenTelemetry | 服务日志、追踪与上报 | 以统一命令结果承载诊断，不搬入基础设施 |
| simple-git、Octokit、keyring | Git、账号与产品集成 | 普通源码调查继续由 Agent 使用 Git；专项检查的真实数据需求另行明确 |
| chokidar、Parcel watcher | 持续监听 | 一次性运行不需要 |
| ZIP、桌面路径与多宿主 Skill 投影 | 完整产品资源交付 | 使用独立包内资源定位与项目目录复制 |

[CLI manifest](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/package.json) 将 core/server 等列为 workspace 开发依赖；[tsdown 配置](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/tsdown.config.ts) 将其代码及大量纯 JavaScript 依赖打入独立命令，同时保留原生模块外部解析。它还构建 library 与 parse-worker 入口。不能仅根据 dependencies 没有 server 一项，就断言发布物没有服务代码。

上游 build:assets 包括 Web App、Skills、许可、原生模块和配置 Schema。[build-skill-assets.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/scripts/build-skill-assets.ts) 从 server assets 经构建写入 CLI dist。目标包只应交付本设计选中的运行代码和方法资源，资源从安装位置解析；实际 tarball 与仓库外安装需要单独验证。

现有 seed 的 `mdast-util-from-markdown`、`mdast-util-gfm`、`micromark-extension-gfm` 仍被链接、段落、i18n 等工具使用；`js-yaml` 用于 Skill 元数据。上游锁文件显示 `remark-parse` 仍依赖 `mdast-util-from-markdown`，`remark-gfm` 仍依赖两个 GFM 扩展库。选择统一入口可以减少重复封装，不能据此把现有检查或仍被间接使用的依赖直接删除。

## 6 行为适配必须显式记录

| 上游行为 | 目标要求与原因 |
|---|---|
| seed 依赖已有项目标记，目录属于 `.ok` | 首次初始化可创建 `.belveth/config.yml`，相关路径与方法同步适配 |
| codebase-wiki 与 OKF 为独立 Pack，首页占位缺 `type` | 目标框架统一执行 OKF，补充首页类型，明确组合与内容适配 |
| seed 安装逻辑包含既有 Agent 目录发现和产品集成 | 默认明确的 `.agents/skills/`，保留同名目录，不搬入宿主投影与上报 |
| apply 收集错误后仍可能继续操作 | 目标停止后续写入，报告已经完成的部分；不伪造目录事务回滚 |
| 用户／项目／项目本地配置共同影响命令 | 目标只读项目 `.belveth/config.yml`，插件启用与资源生成共享配置 |
| Schema 加载问题进入顶层 warnings，但退出码只检查文档计数 | 目标报告执行失败，不能出现缺 Schema 仍通过 |
| lintDocument 捕获校验器错误；OKF 单规则包装还可能只打印异常 | 目标错误必须到达统一失败结果，避免假通过 |
| 无效 YAML 可能按空对象继续，未编译 Schema 被跳过 | 文档语法问题与工具执行失败分别报告，不能降为无规则 |
| ran 从配置推导，fileCount 来自选中列表 | 目标分别记录实际调用类别与实际完成文件；不能代表所有关系检查均成功 |
| 显式文件可绕过扫描过滤 | 目标显式目标与目录扫描使用一致的范围与排除边界 |
| --fix、--errors-only | 目标首版只读，文档问题与执行失败分开，用 0/1/2 表达 |
| 上游 Skill 要求 MCP 写入、图谱与服务预览 | 目标用原生文件操作、适用检查与 Agent 覆盖核对；不宣称保留了完整实时图谱 |

## 7 已有测试与证据限制

| 可用测试来源 | 核对方向 |
|---|---|
| [packages/server/src/seed/plan.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/plan.test.ts) | 计划与既有内容 |
| [packages/server/src/seed/apply.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/apply.test.ts) | 应用计划及写入结果 |
| [packages/server/src/seed/path-safety.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/path-safety.test.ts) | 项目路径边界 |
| [packages/server/src/seed/install-pack-skill.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/install-pack-skill.test.ts) | Skill 安装与冲突 |
| [packages/server/src/seed/seed-frontmatter-guard.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/seed-frontmatter-guard.test.ts) | 模板及根文件 YAML、模板身份 |
| [packages/server/src/seed/okf-conformance.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/seed/okf-conformance.test.ts) | Pack 与 OKF 样例 |
| [packages/cli/src/content/lint-runner.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/content/lint-runner.test.ts) | 扫描、显式目标、目录配置、Schema 与修复 |
| [packages/cli/src/commands/lint.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/cli/src/commands/lint.test.ts) | 报告与路径解释 |
| [packages/server/src/lint/frontmatter-schemas.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/frontmatter-schemas.test.ts) | Schema 解析与映射 |
| [packages/server/src/lint/markdownlint-discovery.test.ts](https://github.com/inkeep/open-knowledge/blob/d167c0252601810781c408417c65b215ccee846f/packages/server/src/lint/markdownlint-discovery.test.ts) | 原生规则配置 |

本轮只阅读源码与代表性断言，未运行这些测试，也未把所有上游测试视为可直接移植。`lint-runner.test.ts` 明确覆盖“缺失 Schema 进入 warnings 且文档诊断仍为空”，说明目标错误语义变化必须增加对应的行为验证，不能只沿用旧断言。

目标验证应分别覆盖纯规则、配置与文件边界、插件单文档／多文档检查，以及仓库外安装。真实 Agent 还要执行初始化、生成和刷新；仅有文件存在、命令启动或静态链接通过，不证明方法已经执行。原始上游实验继续保留原字节，本记录不改写其 `.ok` 路径为 `.belveth`，也不将它们冒充目标运行结果。
