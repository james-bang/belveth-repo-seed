---
description: "查找包内资源、宿主交付位置与维护检查。"
---

# 包内资源

[English](README.md) | 中文

## 摘要

本目录维护随 Repo Seed 分发的规则、参考材料、Skills 和起始文件。references 和 skills 保存共享规则，wiki 保存起始内容。[包使用说明](../README.zh.md)维护安装、配置与迁移步骤。

## 目录

- [归属与交付](#delivery)
- [维护](#maintenance)

<a id="delivery"></a>

## 归属与交付

| 源文件 | 宿主位置 | 用途 |
|---|---|---|
| [repo-seed-config.yml](repo-seed-config.yml) | .agents/repo-seed-config.yml | 默认配置模板 |
| [references](references/) | .agents/references/ | 共享文档、OKF 与 i18n 参考 |
| [skills](skills/) | .agents/skills/ | 共享任务方法 |
| [references/notes](references/notes/) | .agents/references/notes/ | Notes 格式与生命周期规则 |
| [wiki](wiki/) | 配置的 content.dir | codebase-wiki 契约、流程与起始页面 |

源文件归属与交付选择分别决定。未选能力的目录在遍历和校验前跳过；选定目录树保留读取器对普通文件及禁止软链接的检查。Wiki 选择交付共享 OKF 规范。共享文档方法作为公共资源交付。仅选定 Notes 时复制 `references/notes/` 及其归档 Skill；仅选定 i18n 时复制 `references/i18n/` 及手动翻译 Skill。未选能力的可选导航指向完整安装包。运行时术语/模板输入必须存在于选定的宿主路径，不回退。宿主配置定义其实际双语正文范围；Notes 记录路径需要显式纳入。初始化创建缺失文件，保留宿主已有文件和配置。Notes 模块为新宿主创建简短读取入口及初始归档状态；实际记录与封存归宿主。

本 README 是包内资源的维护入口。运行时实现归 [src](../src/)，项目专属说明与决定归源码检出的 docs/ 和 .agents/notes/。

<a id="maintenance"></a>

## 维护

同步更新源文件链接、宿主路径适配与受影响的双语记录。本仓库通过根目录软链接读取 references 和 Skills，直接编辑包内源文件。其他宿主升级时审查采用副本。Notes 入口绑定共享规则，不复制规则正文。宿主实际 Notes 与冻结记录遵循其所属生命周期。

从仓库根运行 `pnpm run test:docs`，检查文档与组装后的资源，包含安装链接、配对及选定的翻译提示词。运行 `pnpm run test:acceptance:package`，核对真实安装包、安装后的资源字节、宿主落点及已有文件保护。修改可执行交付代码时，还须遵循[包验证要求](../README.zh.md#validation)。

## 开发备注

无。
