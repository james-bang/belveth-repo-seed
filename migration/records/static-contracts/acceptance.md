# 公共契约与 Pack 静态规则实施验收

- 日期：2026-09-24。
- 目标版本：`44879965af330678e7f7e9b80cb9aa83eb7b596c` 基础上的本次未提交工作区；活动 CLI 文件由[迁移清单](../../files.json)记录，安装包哈希由本轮安装结果记录。
- 环境：Linux x86_64、非 root、Node.js `v24.15.0`、pnpm `11.7.0`。
- 设计：[公共契约与 Pack 静态规则](../../designs/completed/2026_09_23-05-公共契约与Pack静态规则规范设计.md)。设计的历史验收状态与本次执行结果分别保留。

## 实施范围

框架在 `packages/cli/assets/common/` 维护一份公共 OKF 契约，Pack 资源树维护入口、generate/refresh 流程和五类目录契约。seed 分别复制到项目与内容根 `.belveth/`，不再安装 Wiki/OKF Skills；`--skills-dir` 明确报错。内容根按解析路径拒绝项目根、隐藏目录、node_modules 和已有 Skill 资源树。已有配置、正文、方法与旧 Skills 保留，根 AGENTS 手动合入说明片段。

[逐项来源映射](source-mapping.md)保留旧 Skill 和参考文件的有效规则、合并归属及歧义处理。来源快照和旧补丁冻结保留，模板结构及 template 身份保留；本轮 29 个活动目标的零上下文差异均实际重建并逐字节匹配，见[补丁重建验证](patch-validation.json)。公共 OKF 与 Wiki 的导航要求区分适用层次；普通改页审查不推进整库完成标记。

## 已执行检查

| 命令或场景 | 当前结果 | 证据 |
|---|---|---|
| `pnpm run lint` | 根与两包类型检查通过 | [日志](lint.log) |
| `pnpm run test:tools` | Legacy 313、CLI 107 项通过；CLI 0 跳过 | [日志](tools.log) |
| `pnpm --filter @belveth/cli test:acceptance:package` | 最终 tarball 安装通过；每种内容根 82 个本地资源链接／锚点有效 | [结果](package-acceptance.json)、[日志](package-acceptance.log) |
| `pnpm run test:docs` | 链接、排版、双语、追溯、能力与 Notes 检查全部通过 | [日志](docs.log) |
| 实际 Agent 生成、查阅、增量刷新与单页编辑 | 四个独立任务完成；入口、操作与结果均有轨迹 | 下述实际演练 |

## 实际 Agent 阅读与维护

演练使用本轮建立的独立 checkout 小仓库：两份可执行 JavaScript 源文件、Node 测试及真实 Git 提交，内容根为 `docs/knowledge`。工具通过 tarball 安装在宿主之外，没有 Wiki／OKF Skills；根 AGENTS 按 CLI 使用说明手动接入。每个任务的独立 Agent 从宿主入口获取规则，不继承本轮设计与资源实现上下文。以下证据适用于这个受控小仓库，不代表任意项目的知识质量。

首次生成按 `internal/standard` 产出 7 个中文知识页面和日志。实际路径为根 AGENTS → Pack 契约 → 公共契约／generate → 当前阶段目录契约、说明与模板，没有读取 refresh。首次 lint 检出来源对象字段、重复标题和表格格式问题，Agent 修正后通过 8 个文档检查，另核对 85 个本地链接目标及可达性，再写入真实源提交 `851c0dc2a1e3e7fd3562ff12c6352c0ca3556dcd` 与完成日志，并通过最终 lint。见[实际生成轨迹](agent-generate-trace.md.txt)与[生成后的原始宿主快照](generated-host/)。

独立查阅任务实际只读根 AGENTS、OVERVIEW、两个相关模块页和两份必要源码，正确回答 `500 × 2 + 200 = 1200 cents` 及数量校验先于商品查询的异常顺序，没有读取任何维护流程。见[查阅轨迹](agent-lookup-trace.md.txt)。

增量刷新在宿主源码增加一次真实提交 `91b350400aeb72cc230b26978b586c4dc9138756`，为算价增加平额配送费，并通过源码测试。变更仅含 checkout 源码和对应测试，见[源码提交差异](source-change.patch)。Agent 实际比较 `source_commit..HEAD` 后修订 6 个受影响知识页并写入刷新日志；商品目录模块确认无需改动后保留。完成前后 lint 均通过 8 个文档，3 个源码测试实际通过，链接／来源目标及可达性另行核对。最终提交标记为新 HEAD，profile 保持不变，旧生成日志逐字保留。见[刷新轨迹](agent-refresh-trace.md.txt)、[委托影响审查轨迹](agent-refresh-review-trace.md.txt)、[刷新后宿主快照](refreshed-host/)及[独立保护核对](refresh-validation.json)。没有预加载生成流程或模板；因本轮修改横跨金额接口、图示及测试指引，五类目录的相关要求均被实际读取，不将确认无需修改的商品目录页声称为未读取。

另一独立宿主只维护商品目录模块页，Agent 依根入口读取公共与模块契约，未读取生成或刷新流程。临时 Node 进程验证共享引用、修改返回对象影响后续查询及副本隔离，页面 lint 通过。主流程按完整宿主快照逐文件比较，确认只有该页变化，OVERVIEW、日志、规则与源码均逐字不变。见[实际改页轨迹](agent-edit-trace.md.txt)、[页面差异](page-edit.diff)与[保护核对](page-edit-validation.json)。

## 执行环境与范围

全局 pnpm 启动器在沙箱尝试访问版本切换数据库失败，直接使用本机已安装的固定版本 `11.7.0` 后正常。沙箱内 Node `spawnSync` 对 `node --version` 即返回 EPERM；沙箱外使用相同测试入口完整执行，没有通过修改断言或跳过用例掩盖失败。npm 包安装在临时目录进行。受控宿主源码测试另外在正常本地环境执行，生成基线 2 项、刷新版本 3 项命名测试均通过，见[基线测试](source-tests-before.log)与[刷新版本测试](source-tests-after.log)；不将沙箱中仅文件级汇总作为完整断言证据。

本轮仅验证本地 Linux 和明确记录的 Agent 演练。远端 CI、其他操作系统、大型仓库与多 profile 内容质量、Agent 中止或无 Git 的完整调查、自动根 AGENTS 合并、其他 Pack、旧项目自定义方法的自动迁移均不在这些结果覆盖内。Mermaid 渲染与来源事实质量按演练实际观察分别说明；文件存在或 lint 通过不被作为 Agent 行为证明。未运行完整仓库 `test:all`，未提交、推送或发布包。

现有 proposed Note 继续追踪尚未交付的后续能力整合；本轮更新其静态交付事实与证据链接，没有完全替代或封存旧记录。开始时已有的提案和追溯修改保留，冻结 Notes、旧源码快照和历史验收结果不改写。
