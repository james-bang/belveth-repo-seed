---
description: "安装旧文档检查工具，并手动接入项目需要的规则和模板。"
---

# @belveth/legacy

[English](README.md) | 中文

## 摘要

安装 `bv-legacy` 检查 Markdown、双语配对和 Agent Notes，无需向项目复制工具源码。从 `materials/` 手动采用选定规则、Skills、模板和配置。安装不会采用模块、修改项目文件或注册 Git 驱动。独立的 BelVeth CLI 提供 `bv seed` 和 `bv lint`，运行不依赖本包。

## 目录

- [安装](#install)
- [采用模块](#adopt-modules)
- [配置检查](#configure-checks)
- [Git 与写入](#git-and-writes)
- [维护与升级](#maintain-and-upgrade)
- [开发](#development)
- [开发备注](#dev-note)

<a id="install"></a>

## 安装

使用 Node.js `^22.19.0 || >=24.0.0`。依赖 Git 的流程使用 SHA-1 Git 仓库。在目标项目安装本地构建的 tarball；本次交付不包含 npm 发布：

```sh
npm install --save-dev /absolute/path/belveth-legacy-0.1.0.tgz
npx bv-legacy --help
npx bv-legacy verify-md-links
```

最后一条命令需要先完成下述手动配置。工具及运行依赖保留在安装包中，宿主无需配置 TypeScript 或构建源码。业务代码可以使用其他语言。

<a id="adopt-modules"></a>

## 采用模块

[模块清单](modules.json)区分包源码归属（`files`）、必需检查（`checks`）和宿主材料路径（`materials`）。先采用 `foundation`，再选择 Reference、Guide、Testing、Postmortem、Notes 或 i18n。从 `node_modules/@belveth/legacy/materials/` 将选定材料路径复制到宿主相同相对路径，保留必需模块依赖。可用 Skills 不代表采用模块或自动执行方法。

复制前检查已有文件。合并宿主 README、AGENTS、配置与命令绑定，保留业务身份、命令、测试、决定及已修改内容，不要直接覆盖已有文件。新项目复制 LICENSE 和 NOTICE；已有项目保留原许可并纳入完整 legacy 归属及许可文本。seed 决定记录、冻结历史和迁移证据不属于宿主材料。

在宿主 AGENTS 声明选定规则，链接实际架构、贡献说明、业务检查和决定归属。用已核实事实填写模板并执行每项文档操作；模板不能证明事实。例如单语 Guide 采用公共基础与 Guide 规则，无需 i18n。英文 Notes 需要 Notes 与公共基础；双语 Notes 还需 i18n 和显式活动范围。随附参考译文不要求宿主内容也维护双语。扩展翻译 Skill 仍需显式调用。

仅在宿主没有归档清单时初始化空清单。已有记录与封存保持字节不变。现有 ADR/RFC 历史保留原归属，不为填写模板编造备选方案或转换历史。

<a id="configure-checks"></a>

## 配置检查

命令默认使用当前工作目录。从其他位置调用时显式指定项目：

```sh
npx bv-legacy --project /absolute/path/to/project verify-md-links
```

相对文档参数和配置路径属于该项目，不属于安装目录。宿主配置保留在 `.belveth/legacy/markdown-scope.manifest.json`、`.belveth/legacy/doc-budgets.manifest.json`，以及采用 i18n 时的 `.belveth/legacy/translation-pairing.manifest.json`。缺少必需配置会失败，不回退到包内示例。 清单内的路径和 glob 仍相对于宿主根目录。Legacy 只读取 `.belveth/legacy/`，不支持旧 `scripts/` 配置，与 CLI 配置独立。安装包内的工具说明以 `<host>/` 标识宿主文件；工具及样例保留在包内，无需创建宿主 `scripts/` 目录。

Markdown include/ignore 范围覆盖采用材料与宿主文档，链接和段落共用范围；预算只检查声明页面。i18n 的 include/ignore/excluded 语义遵循复制的规则：忽略的历史可以保留配对，不配对例外禁止伴随译文。冻结 Notes 排除活动扫描，但保留入站链接与归档检查。不能通过缩小范围隐藏已采用文档的问题。

将选定检查绑定到宿主脚本并组合聚合命令，不覆盖业务 `test` 或 `lint`。仅采用公共基础的示例：

```json
{
  "scripts": {
    "verify-md-links": "bv-legacy verify-md-links",
    "verify-md-wrap": "bv-legacy verify-md-wrap",
    "verify-doc-budgets": "bv-legacy verify-doc-budgets",
    "verify-skill-invocation-metadata": "bv-legacy verify-skill-invocation-metadata",
    "test:docs": "npm run verify-md-links && npm run verify-md-wrap && npm run verify-doc-budgets && npm run verify-skill-invocation-metadata"
  }
}
```

按清单添加选定模块检查。来源追溯、包归属和 seed 验收检查不进入宿主聚合命令。用故意损坏的链接验证每个新增目录，恢复后分别运行文档与业务检查。结构检查通过不能证明翻译忠实或事实正确。

<a id="git-and-writes"></a>

## Git 与写入

依赖 Git 的命令要求项目为 Git 工作树根目录，支持正常 worktree。保留配对流程的 Git 对象与可达确认历史。命令保留旧工具参数、退出码和显式写入模式。检查保持只读，确认、归档封存和冲突处理只写宿主状态，不修改安装包。

```sh
npx bv-legacy verify-translation-pairing --write README.md
npx bv-legacy verify-translation-pairing README.md
npx bv-legacy gen-translation-brief README.md
```

仅确认已审查配对，提交两种语言和 sidecar；后续出现未确认修改时才生成 brief。缺失旧对象必须从拥有它的仓库恢复，不能用当前文本替代历史证据。Notes CI 必须提供可信的变更前 `DSH_ARCHIVE_BASE_REF`。

按安装包内的 [i18n 合并流程](materials/scripts/i18n/merge-setup.md)（[中文](materials/scripts/i18n/merge-setup.zh.md)）检查并保留已有属性和注册。显式将 `sh node_modules/@belveth/legacy/scripts/i18n/merge-translation-pairing-driver.sh %O %A %B %P` 注册为驱动。Node 无法执行已安装工具时，回退保留普通未解决冲突。恢复依赖后使用 `bv-legacy merge-translation-pairing --resolve`，或中止合并。安装不修改 Git 配置、hooks 或 `.gitattributes`。

<a id="maintain-and-upgrade"></a>

## 维护与升级

更新包依赖以升级工具，已复制材料另行审查和合并，不提供自动材料更新器。使用旧源码副本的项目可以将脚本切换为 `bv-legacy`，核对调用方后删除被替代工具源码，保留宿主配置与内容。已有采用者不会被自动修改。

退出能力不授权删除记录、封存、归属声明或保留内容。按复制的生命周期规则维护剩余消费者。源码路径不是稳定可执行接口，包命令才是受支持入口。

<a id="development"></a>

## 开发

源码工作区使用 pnpm `11.7.0`，安装锁定依赖后运行 `pnpm --filter @belveth/legacy build`、`pnpm --filter @belveth/legacy lint` 和 `pnpm --filter @belveth/legacy test`。构建生成可执行产物与材料副本，工具链接指向安装包；编写的规则只有一份来源。`pnpm --filter @belveth/legacy pack --pack-destination /tmp/legacy-package` 生成 tarball。包测试不能替代独立安装和接入验收。

Legacy 保留 MIT 许可及上游归属，见 [LICENSE](LICENSE) 和 [NOTICE](NOTICE)。CLI 的独立许可不替代它们。

Legacy 来源为 deepseek-harness（DSH），[NOTICE](NOTICE)记录采用版本与归属。来源引入已完成，后续修改由本仓库 Git 历史、决定记录和测试维护，不再刷新 DSH 补丁或目标哈希。未来主动引入上游改动时，单独记录该次来源与版本。

<a id="dev-note"></a>

## 开发备注

无。
