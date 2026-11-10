# Agent Note: 来源引入文档归属

Status: implemented

[English](2026-11-10-source-import-documentation-home.md) | 中文

## 问题

已完成来源引入在工作区证据退役后，仍留下账本、历史设计及独立的根文档入口。不核对决定就删除文档，会使理由失去归属或抹去验收义务；把所有旧计划搬入当前产品设计，又会赋予它们原本没有的现行权威。

## 决定

[来源引入记录](../../../../docs/records/source-import/README.zh.md)维护一个双语入口与两份保留的中文历史设计，根目录不保留 migration。账本与 21 份已完成设计集合在 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23 保留精确字节，来源原文、补丁与报告继续固定在 511e68abda0a203c1a57ac2e425d5220eb2a220f。历史引用保留精确版本、原路径与锚点，通过当前相对导航指向统一留档入口。普通 clone 保留两个祖先提交。

[逐设计核对](../../../../docs/records/source-import/decision-audit.json)标识可复用方法、宿主归属、Notes 生命周期、语言范围、安全退出、Pack 资源及安装与测试边界的活动归属。[统一 CLI 决定](../architecture/2026-11-09-unified-knowledge-cli.zh.md)同时承接原先主要集中在插件提案中的已交付抽取取舍。详细历史映射、替代方案与结果仍可按记录版本读取，当前理由在 Notes 与交付契约维护。

[两份保留设计](../../../../docs/records/source-import/README.zh.md#design-status)保留日期、状态、正文与边界，仅修导航并显式豁免配对。Markdown 模块验收仍缺真实 Agent 用户旅程；通用插件继续后置，固定 MVP 仍需实质内容与维护索引验收。旧 Node.js 22/MIT 支持与当前 Node.js 24 CLI 行为继续分别承担义务。文档移动不改变实施或验收状态。

本决定部分替代[证据退役](2026-11-10-migration-evidence-retirement.zh.md)、[材料整理](2026-09-17-migration-material-organization.zh.md)、[来源收束](2026-11-09-source-import-closure.zh.md)和[项目文档归属](2026-11-09-project-documentation-ownership.zh.md)中的工作区放置条款。它们仍有独立的留档访问、主题归集、署名、截止版本及项目与交付归属理由，没有记录被完整替代或满足归档条件。本批不删除或归档活动 Note；封存 Notes、路径与封存保持不变。

## 曾考虑的替代方案

**保留根目录 migration：**可以直接读取旧计划和账本，但来源引入结束后仍有第二处文档归属。

**将整个目录搬入 docs：**减少根目录入口，却继续把旧账本与已完成计划作为维护文档，未区分现行决定和未完成义务。

**不核对有效决定就删除计划：**能更快减少文件，却可能让当前选择只在历史中保留理由，或暗示缺失验收已经完成。固定 Git 访问与明确现行归属共同保留两类证据。

## 后果

项目文档、决定链接、扫描清单与整仓验收使用新入口。留档正文及原始结果内的历史路径继续描述对应版本。浅检出需要固定历史，较小的工作区不代表完整 clone 同比缩小。来源许可、NOTICE 与署名继续随交付保留；Notes 保留独立的可信基线与生命周期校验。再次引入来源时使用单独标识的项目记录，不重开旧账本。

[执行记录](../../../../docs/records/source-import/acceptance.zh.md)维护 PDCA、保真、留档恢复、相关检查与独立审查。已有无关工作不纳入本批。
