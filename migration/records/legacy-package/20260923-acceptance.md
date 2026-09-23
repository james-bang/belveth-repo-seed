# Legacy 独立包实施与验收

后续整合结果见[最终验收](20260923-final-acceptance.md)；以下保留本轮收尾前的实际结果与覆盖边界。

- 日期：2026-09-23
- 状态：独立包与现有验收已完成；仓库生成别名的双语范围收拢尚未完成。
- 设计：[Legacy 独立包与手动接入设计](../../designs/completed/2026_09_23-03-Legacy独立包与手动接入设计.md)。
- 环境：Linux、Node.js v24.15.0、pnpm 11.7.0；基线为 `dd59482c19c8d91991c1749d34d72f3b22012b84`，实施修改尚未提交。验证期间 HEAD 另新增两个仅含设计文档的提交，观察到的 HEAD 另记在状态文件中。
- 版本与文件证据：[状态及源文件哈希](20260923-state.json)、[逐文件归属映射](20260923-moves.json)、[根 Agent 材料副本核对](20260923-self-adoption.json)。

## 实现结果

旧工具、规则源文件、模块清单与接入验收归 `packages/legacy`。包以 `bv-legacy` 运行编译产物，普通相对路径属于目标项目，实际 Git 操作要求工作树根目录。只读配对检查仍可在没有 Git 的目录运行。宿主手动复制 `materials/`，运行依赖留在包内，不需要工具源码或 TypeScript 构建环境。

根目录保留宿主配置、仓库决定与迁移证据。根 Skills 和 Notes 规则保留普通文件，作为手动同步的材料副本；26 个文件已与构建材料逐字节核对。根文档与脚本说明通过生成别名供本仓库使用。350 份固定来源、冻结路径与原始历史证据保持迁移前字节，非冻结 Markdown 只修复必要导航。CLI 运行源码未修改。

本地 tarball 位于 `.artifacts/delivery/belveth-legacy-0.1.0.tgz`，大小与 SHA-256 见状态文件。未发布 npm，未提交实施修改，未推送。实际安装验证使用本地 tarball，不以工作区依赖链接代替安装。

## 验证结果

| 命令或流程 | 实际结果 | 证据 |
|---|---|---|
| `pnpm run test:docs` | 链接、段落、预算、双语、迁移追溯、能力声明和 Notes 检查通过 | [文档输出](20260923-docs.log) |
| `pnpm run lint` | 根维护代码及两个包的类型检查通过 | [类型检查输出](20260923-lint.log) |
| `pnpm run test:tools` | legacy 313 项与 CLI 17 项测试通过 | [工具测试输出](20260923-tools.log) |
| `pnpm run test:acceptance` | 隔离仓库维护与失败注入，42 次命令验证通过 | [原始结果](20260923-repository.json) |
| `pnpm run test:acceptance:adoption` | 26 个新建／已有宿主组合，5,495 次命令验证通过 | [原始 JSON 的无损 gzip](20260923-adoption.json.gz) |
| `pnpm run test:acceptance:package` | npm 禁用安装脚本安装、完整材料字节、跨目录调用、worktree、错误参数与安装包不变，21 次命令验证通过 | [原始结果](20260923-package.json) |
| `pnpm run test:acceptance:notes` | 双语 Notes，91 次命令验证通过 | [原始结果](20260923-notes-bilingual.json) |
| `LEGACY_NOTES_LANGUAGE=en pnpm run test:acceptance:notes` | 英文 Notes，75 次命令验证通过 | [原始结果](20260923-notes-english.json) |

接入演练实际安装包内工具，并按模块复制构建材料。独立 npm 安装验收对安装包内全部材料与构建目录进行逐文件哈希比对，证明演练使用的材料字节确实随包交付。合并驱动通过 `sh` 显式注册，不依赖 tarball 内的执行位。归档测试覆盖可信基线、同时篡改正文与清单、旧历史保留和无 i18n 的保护。

根维护入口另以完整基线 SHA 和相对 `--host .` 验证只读退出预检，确认命令转发不改变宿主路径解释。`git diff --check` 通过。原始结果保留实际临时路径和诊断；压缩保存的接入结果解压后与原始 JSON 字节一致，原始内容哈希保存在状态文件中。

## 未完成与覆盖边界

根 `docs/` 是生成目录别名，根 `scripts/` 中的 Markdown 也是生成文件别名；对应的包内真实源文件已经纳入双语检查。生成别名目前仍参与该检查。双语历史应由可提交的源文件维护，停止对这些生成别名重复维护的范围变更尚待明确授权，见[未应用的范围补丁](20260923-pending-scope.patch)。

当前隔离仓库验收复制时将别名解引用为普通文件。它证明维护检查与故障恢复，但不能证明保留生成别名的真实 Git clone 具有同样的双语历史恢复条件。该项收拢与对应验收完成前，设计不进入 completed，Agent Note 保持 proposed。

本次没有执行远端 CI、npm 发布、其他操作系统或 Node.js 22 的运行验收。声明的 legacy Node.js 范围保留旧工具要求；实际运行环境仅为上述 Node.js 24。机械检查不证明翻译语义、宿主业务正确性或任意第三方项目兼容。
