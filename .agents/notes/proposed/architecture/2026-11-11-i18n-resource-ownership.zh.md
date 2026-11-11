# Agent Note: i18n 资源归属

Status: proposed

[English](2026-11-11-i18n-resource-ownership.md) | 中文

## 问题

宿主 docs/i18n 混合可复用材料与项目文档。模板实际存在 Agent 参考、程序检查及历史翻译消费方，只将其视为机器默认值会遗漏用途；隐藏的独立默认值可能让 Agent 与工具读不同文件，把共享规则放进仅显式调用的 Skill 则会模糊日常读取入口。

## 提案

[审阅设计](../../../../docs/designs/2026-11-11-i18n-resource-ownership.zh.md)将九个材料全部归 assets/.agents/references/i18n，按相同宿主相对位置交付。README 三件套改名 maintenance，术语、translation-prompt 及 style-samples 保持单文件格式。不将 Markdown 输入迁入 src，不建立单独 assets/i18n 默认树。

各 Skill 按任务明确读取契约：日常双语文档读取维护约定/规则及选定术语，按需读取语体样例；显式整篇翻译还读取选定模板作为参考；简报更新优先使用内联工作集；文字、残留清理、审查、精简、Notes 及提交前方法只读适用材料。保留显式调用开关及本地 OpenAI 保护，不新增 Skill 或模型服务。

Agent 与工具使用相同宿主输入：没有覆盖时读取交付的 .agents/references/i18n 文件，已有 terminology 与可选 prompt 字段选择精确宿主文件。无效/缺失输入失败，不隐藏回退包或旧路径。brief 只读术语，check-prompt 读二者，纯渲染 API 继续接收调用方文本。保留默认 golden 字节、既有固定检查样例、整文件 Git blob SHA-1 记录、快照、恢复及合并行为。

选择性吸收上游 fcc0ad46 的通用英文 UI sentence case 及同批升级说明方法；保留 Notes 政策，暂缓章节哈希与已实施机械 Note 删除，不引入 DSH 持久化/发布要求，实际采用时记录来源。迁移保留宿主定制、无关正文/配置，修复活动链接及适配 sidecar，仅删除已承接的旧交付文件；退出 i18n 保留共享参考。

通用 UI 大小写及同批迁移说明方法已实施，来源为上游 fcc0ad462172522aaf5c93a7b2e01f6b9f0b0159 的 dsh-prose-standard 与 dsh-create-upgrade-guide。适配不引入 DSH UI 接口、检查命令、固定指南 kind 或版本目录；输入选择已实施：Agent 与工具共用配置选定的术语/模板路径，配置错误在命令边界失败，brief 不读取模板正文；九份材料已归共享参考，Agent 与工具共用选定宿主文件；旧版及定制输入迁移已验证，完整验收尚未完成。

保留既有 [MIT 来源声明](../../../../packages/repo-seed/licenses/DSH-NOTICE.txt)。验证：pnpm run test:docs 通过，共 63 组配对、250 个文件，包含提示词契约及交付资源检查；范围差异检查通过。

迁移证据包含真实旧安装包升级：显式旧路径及搬迁后的定制输入生成逐字节相同的请求/响应快照，共享默认文件缺失时失败而不探测旧文件。宿主注释、无关旧目录文档、许可/署名夹具、配对记录、非空快照 refs 及 Git 配置保留，未审查配对仍失去同步；持久 CLI 回归另覆盖显式旧输入及 init/定制搬迁。安装包包含保留的未提交可选文档退役，不能仅用提交 OID 标识其字节。

## 考虑过的替代方案

**保留 docs/i18n：**迁移最少，但框架材料继续混入业务文档。**归 dsh-doc 或 dsh-translate-docs：**将归属绑定某个消费方或引入显式加载歧义。**模板/术语仅放 src 或包内资产目录：**增加既有 Agent 读者的包路径发现及版本差异。**运行时与 Agent 各留副本：**产生竞争默认值。统一交付的共享目录符合实际消费关系。

**新增日常 i18n Skill、资源导出命令、隐式旧路径探测或自动模型流水线：**共享文件访问不需要这些机制；保留现有命令及显式路径，可选 prompt 字段承接当前定制而非掩盖迁移。

## 验收标准

按已授权的 0～5 批执行 PDCA、独立 Fresh Review 及范围提交。验证逐 Skill 的声明链接/读取条件、调用开关、默认/定制输入一致性、相关失败用例、默认快照不变、真实 tarball 交付及单语范围。保留全部现有接入/生命周期身份、宿主定制、Git 对象/refs/注册、署名及冻结历史，最终运行未过滤 test:all。链接/元数据检查不证明真实 Agent 遵从或语义质量。

本轮只修订设计/提案/导航三件套，状态仍为 proposed。[Foundation 边界决定](../../implemented/architecture/2026-11-11-foundation-domain-boundaries.zh.md)、[文档基础决定](../../implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)、独立保留的未提交可选文档退役及[Notes/i18n 独立性](../../implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)保留独立理由，实施后再判断部分替代，本提案不归档记录。

## 风险

源码有效链接可能安装后断裂；宽泛 README/include 可能误让宿主维护交付译文；覆盖采用副本可能抹掉定制；Agent/工具选择不同文件可能悄悄改变术语；移动 Markdown 参考时改机器围栏会改变行为。保留真实消费方及协议证据，验证打包/范围，不改冻结正文或出站链接。
