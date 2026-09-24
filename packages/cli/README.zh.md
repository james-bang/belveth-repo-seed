# BelVeth CLI

[English](README.md) | 中文

使用原生文件和 Git 初始化代码 Wiki、检查 OKF 知识。需要 Node.js 24 或更高版本，无需项目服务。CLI 不生成正文、不校验链接目标，也不证明内容真实。

## 使用

通过 `npm install --prefix <tools-dir> <tarball>` 安装本地包，再调用 `<tools-dir>/node_modules/.bin/bv`。源码工作区内运行 `pnpm --filter @belveth/cli build`，然后使用 `node packages/cli/dist/cli.js`。

```sh
bv seed --project /path/to/project --pack codebase-wiki --dry-run
bv seed --project /path/to/project --pack codebase-wiki
bv lint --project /path/to/project --json
```

seed 安装目录说明、模板、首页、日志和 Wiki／OKF Skills。阅读 `.agents/skills/codebase-wiki/SKILL.md` 生成或刷新知识。已有文件与同名 Skill 目录保留，seed 不升级它们。`--skills-dir` 选择项目内安装位置。写入失败会报告已完成部分；修正原因后重跑。

内置 Pack 是 `assets/packs/codebase-wiki/` 下的普通文件树。可直接编辑首页、日志、各目录的 `.belveth/frontmatter.yml` 和 `.belveth/templates/` 模板。相对路径映射到 `content.dir`，seed 原样复制文件字节，包括隐藏目录资源，不需要内容注册表或模板引擎。在文件树中增加文件即可扩展骨架，重新打包 CLI 后交付修改；再次运行 seed 仍保留项目已有文件。

## 配置

```yaml
content:
  dir: wiki
pack: codebase-wiki
schemas:
  - appliesTo: "modules/**"
    file: ".belveth/schemas/module.schema.json"
```

保存到 `.belveth/config.yml`。没有领域约束时省略 `schemas`。匹配模式针对内容相对路径，不含扩展名；Schema 文件相对项目根。多个匹配 Schema 共同生效。支持单文件内引用，不加载网络或跨文件引用。

项目默认使用调用目录，不向上查找。其他路径相对项目根。新项目 seed 必须指定 `--pack codebase-wiki`；Pack 与配置冲突时报错。lint 必须有配置，可指定内容根内的文件或目录。

lint 执行 OKF、匹配的项目 Schema 与 Markdown 格式检查。项目内 `.gitignore` 和根目录 `.belvethignore` 同时约束扫描及显式目标。排除隐藏目录、`node_modules`、符号链接及 Skill 目录；显式符号链接被拒绝。MDX 作为 OKF 文档问题报告，空范围属于执行失败。

最近的 Markdownlint 数据配置控制文档。支持 JSON、JSONC、YAML、`.markdownlintrc` 及项目内 `extends`，拒绝 JavaScript 配置。默认格式规则与上游一致，关闭行长度检查；原生配置可以覆盖它们。

## 结果与验证

退出 `0` 表示完成且无问题，`1` 表示文档问题，`2` 表示配置或执行失败；seed 不使用 `1`。lint 只读。`--json` 输出单个对象，包含状态、诊断、失败和实际执行范围；诊断行列从一开始。部分完成不能通过。

运行 `pnpm --filter @belveth/cli lint` 做类型检查，运行 `pnpm --filter @belveth/cli test` 做规则与 CLI 测试；test 先构建当前源码。`pnpm --filter @belveth/cli test:acceptance:package` 在临时目录打包并安装真实 tarball，再验证资源、seed 和 lint，不链接工作区依赖。它需要访问 npm registry 或已有 npm 缓存；安装失败仍报告失败。`pnpm --filter @belveth/cli pack --pack-destination <dir>` 生成可分发安装包。

`pnpm --filter @belveth/cli test:all` 串联两层测试，将日志和 JSON 结果写入 `packages/cli/.artifacts/`。权限测试要求非 root Linux，其他环境显式跳过相关用例。完整入口区分 `passed`、`failed` 和 `uncovered`，分别退出 0、1、2；权限用例跳过不算完整验收通过。

## 来源与许可

本包基于 Inkeep OpenKnowledge 的 `d167c0252601810781c408417c65b215ccee846f` 适配，采用 GPL-3.0-or-later。参见 [NOTICE](NOTICE) 与 [LICENSE](LICENSE)。该许可独立于仓库原有 MIT 材料。第一阶段不整合仓库旧文档工具，也不暴露通用插件 API。
