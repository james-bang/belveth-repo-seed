---
description: "查找包内资源、宿主交付位置与维护检查。"
---

# 包内资源

[English](README.md) | 中文

## 摘要

运行 `repo-seed init --help` 可查看包中启用的模块，模块条目仅适用于含该模块的发行版。本目录维护共享规则、参考材料和 Skills。`modules/wiki/assets/pack/`维护起始内容。[包使用说明](../../../README.zh.md)维护安装与配置。

## 目录

- [归属与交付](#delivery)
- [维护](#maintenance)

<a id="delivery"></a>

## 归属与交付

| 源文件 | 宿主位置 | 用途 |
|---|---|---|
| [repo-seed-config.yml](repo-seed-config.yml) | .agents/repo-seed-config.yml | 默认配置模板 |
| [references](../../writing/assets/references/) | .agents/references/ | 共享文档参考 |
| [skills](../../writing/assets/skills/) | .agents/skills/ | 共享任务方法 |
| `modules/notes/assets/references/notes/` | .agents/references/notes/ | Notes 格式与生命周期规则 |
| `modules/wiki/assets/references/wiki/` | .agents/references/wiki/ | Wiki 编写规则、流程和模板 |
| `modules/wiki/assets/pack/` | 配置的 content.dir | Wiki 起始概览与日志 |

源文件归属与交付选择分别决定。未选能力的目录在遍历和校验前跳过；选定目录树保留读取器对普通文件及禁止软链接的检查。Wiki 和 Notes 共用一份交付的 OKF 规范。共享文档方法作为公共资源交付。仅选定 Notes 时复制 `references/notes/` 及其归档 Skill；仅选定 i18n 时复制 `references/i18n/` 及手动翻译 Skill。按选定检查投影能力专属说明和导航，再适配链接。可见链接若仍指向未选能力，交付会失败，不再回退到包内参考。运行时术语/模板输入必须存在于选定的宿主路径，不回退。宿主配置定义其实际双语正文范围；Notes 记录路径需要显式纳入。初始化创建缺失文件，保留宿主已有文件和配置。Notes 模块为新宿主创建简短读取入口及初始归档状态；实际记录与封存归宿主。

<a id="conditional-guidance"></a>

### 条件说明

共享源材料通过独占整行、无缩进的 `repo-seed:if` / `repo-seed:endif` HTML 注释保留可选说明。条件为 `docs`、`notes` 或 `i18n`，匹配宿主的检查选择；区块不能嵌套。每个区块须自包含，包括引用式链接的定义。例如：

```markdown
<!-- repo-seed:if i18n -->
Read the [bilingual maintenance contract](../../i18n/assets/../../i18n/assets/references/i18n/maintenance.md).
<!-- repo-seed:endif -->
```

交付时移除停用区块、剥离启用标记，再适配活动链接及配对记录。代码样例保持字面内容。无效标记或仍指向未选能力的可见链接会在宿主写入前失败；选定链接继续检查目标及锚点。选择变化时须审查并刷新采用副本，保留宿主定制；init 保留已有文件。运行输入和归档记录不参与此投影。

本 README 是包内资源的维护入口。运行时实现归 [CLI](../../../cli/)、[各模块](../../../modules/) 与`modules/wiki/` 和 `modules/notes/`，项目专属说明与决定归源码检出的 docs/ 和 .agents/notes/。

<a id="maintenance"></a>

## 维护

同步更新源文件链接、宿主路径适配与受影响的双语记录。本仓库通过根目录软链接读取 references 和 Skills，直接编辑包内源文件。宿主使用 `resources diff` 审阅交付副本。Notes 入口绑定共享规则，不复制规则正文。宿主实际 Notes 与冻结记录遵循其所属生命周期。

从仓库根运行 `pnpm run test:docs`，检查文档与组装后的资源，包含安装链接、配对及选定的翻译提示词。运行 `pnpm run test:acceptance:package`，核对真实安装包、安装后的资源字节、宿主落点及已有文件保护。修改可执行交付代码时，还须遵循[包验证要求](../../../CONTRIBUTING.zh.md#package-validation)。

## 开发备注

无。
