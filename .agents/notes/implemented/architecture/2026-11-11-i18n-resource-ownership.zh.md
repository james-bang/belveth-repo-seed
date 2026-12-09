---
type: Decision
title: "i18n 资源归属"
decision_status: implemented
---

[English](2026-11-11-i18n-resource-ownership.md) | 中文

## 问题

可复用 i18n 材料混入宿主 docs，模糊了归属。模板实际存在 Agent 参考、检查器和历史翻译消费方；独立包默认值可能让 Agent 与工具读取不同输入，把共享规则归入仅显式调用的 Skill 则会模糊日常入口。

## 决定

[项目架构](../../../../docs/architecture.zh.md)将九份材料统一归入 modules/writing/assets/references/i18n，并交付到宿主 .agents/references/i18n。README 三件套命名为 maintenance，术语、translation-prompt 与 style-samples 保留单文件格式。i18n 模块维护可执行行为和固定检查样例；宿主配置以精确的项目相对路径选择术语与可选模板，缺省读取交付的共享文件。输入缺失或非法时失败，不探测包内或旧路径；brief 只读术语，check-prompt 读二者，纯渲染器接收调用方文本。

各现有 Skill 按任务声明读取方式：日常双语文档读取维护约定、规则和选定术语，按需读取语体样例；显式整篇翻译还读取选定模板，简报更新优先使用内联工作集。其他 Skill 读取适用参考，不隐式调用翻译。保留两个调用开关及本地 OpenAI 保护，不新增 Skill、模型服务、资源注册表或仅供包内使用的输入树。

init 交付共享参考，不将其纳入宿主内容配对范围，不覆盖已有文件或配置；普通文档/链接检查覆盖这些材料。本仓库只配对实际维护约定/规则源三件套一次，根别名读取相同文件，三个单文件格式继续排除；退出 i18n 保留共享参考。迁移说明通过显式字段保留定制输入，逐个核对旧交付文件，保留无关正文、注释、记录、Git 注册及恢复 refs。

通用英文 UI sentence case 和同批迁移说明方法适配自上游 fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159 的 seed-write-prose 与 dsh-create-upgrade-guide；既有 [MIT 来源声明](../../../../NOTICE)保持原样。不引入 DSH UI 接口、固定指南/版本目录、持久化/发布要求、章节哈希及已实施 Note 删除政策。

[共享 Skill 对齐](2026-11-12-shared-skill-parity.zh.md)为宿主自选路径的升级指南增加可选格式检查，并保留上述确认、保留和冻结决定。

[共享归属决定](2026-11-12-shared-assets-ownership.zh.md)维护本仓库的实际共享源、Notes 规则分离及项目内只读别名。其他宿主保留其采用文件与配置，本记录中的独立契约继续活动。

## 考虑过的替代方案

**保留 docs/i18n：**减少搬迁，但框架参考继续混入业务文档。**归 seed-maintain-docs 或 seed-translate-docs：**绑定单个消费方或显式加载边界。**输入仅放 src 或包内资产：**要求 Agent 定位另一个安装版本。**运行时与 Agent 各留默认副本：**可能产生竞争字节。统一交付的共享参考目录覆盖实际消费方。

**新增日常 i18n Skill、隐式旧路径回退或自动模型流水线：**共享访问不需要这些机制；显式字段保留定制，同时暴露尚未完成的迁移。

## 影响

宿主获得九个共享文件，升级时审查采用副本。默认模板渲染与预录响应字节、整文件 Git blob SHA-1 记录、快照、恢复及合并语义保持不变。配置定制输入时完整替换默认值，旧路径仅在显式选择时继续可用。

[Foundation 决定](2026-11-11-document-foundation-refactor.zh.md)及[领域边界决定](2026-11-11-foundation-domain-boundaries.zh.md)继续维护配置、依赖和交付保证，本决定细化材料位置和输入选择；部分替代[项目文档归属](../process/2026-11-09-project-documentation-ownership.zh.md)的输入/默认路径条款，其项目与交付分离理由继续活动。[Notes/i18n 独立性](../process/2026-09-22-notes-i18n-decoupling.zh.md)继续维护语言转换及冻结保护；独立保留的可选文档退役保留自身范围。没有完全替代、归档、删除或拒绝旧 Note，这些决定以各自独立理由继续活动。

## 验证

实施按 0～5 批执行范围检查、独立 Fresh Review 及提交；未过滤 pnpm run test:all 全部八项通过：构建、文档、lint、工具、工作区、Notes、接入和打包。基线保留原有未提交字节/暂存区、受保护文件、快照 refs 和真实旧安装包。旧 tarball SHA256 为 a53af049171a8e1fedae94e05ccbedb80940c57aa65dd3c1d6b0f76ea6966564，迁移 tarball SHA256 为 63911489d337ca6dcdda531dbad4663764d4873e166c997a883677aaa064a901；两者包含另行保留的未提交可选文档退役，仅凭提交 OID 无法确定其字节。

真实旧安装包升级经显式旧路径及定制输入搬迁后，请求/响应快照逐字节相同；缺少新默认文件时失败，未审查配对仍失败。宿主注释、无关旧文档、许可/署名夹具、配对记录、非空快照 refs 及 Git 配置均保留；持久 CLI 回归覆盖旧路径选择及 init/定制搬迁。范围检查通过，共 147 项 Node 测试、273 项领域测试、零跳过，文档 65 组配对/259 个文件；接入及生命周期覆盖保留全部 12 和 66 个基线身份。

选定历史证据保留在工程记录（`git show '1eeabdd6293331e581e490040d2971d8ee454295:docs/records/local-validation/acceptance.zh.md'`，片段 `#history`）。静态链接与调用元数据证明声明阅读入口，不证明真实 Agent 遵从或翻译质量；未执行真实 Agent/模型请求、远端 CI 或发布。
