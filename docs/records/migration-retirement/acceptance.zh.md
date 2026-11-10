# 工作区迁移证据退役验收

[English](acceptance.md) | 中文

日期：2026-11-10。来源基线及保留档案：511e68abda0a203c1a57ac2e425d5220eb2a220f。

## Plan

从工作区退役 migration/upstream、migration/patches 和 migration/records，在 Git 中保留它们的精确内容。移除工作区专属校验器、命令绑定及篡改验收。保留无关工作、许可、署名、交付资源和封存 Notes。当前引用必须能够定位原留档材料，普通 clone 必须保留读取能力。

## Do

三棵目录共 891 个文件、91,228,550 字节，删除前每份文件的 Git blob 身份均与固定留档一致。原 verify-migration 实现和命令已移除，包括完整自检中的调用。整仓验收保留留档祖先，在普通 clone 后验证留档入口引用，读取原文、补丁和报告。工程记录的链接与段落检查接替已退役报告的检查，结果输出归 packages/cli/.artifacts/workspace-acceptance.json。

历史引用使用[留档入口](../../../migration/README.zh.md#archive)，保留完整版本、原路径及原锚点。设计和历史 Markdown 仅修必要导航，files.json 保持不变。[退役 Note](../../../.agents/notes/implemented/process/2026-11-10-migration-evidence-retirement.zh.md)记录政策变化及对三份既有决定的部分替代，其独立理由继续保持活动，没有改动或封存任何已封存 Note。

## Check

验证使用仅含本批改动、以留档基线为祖先的候选树，环境为 Linux、Node v24.15.0 和 pnpm 11.7.0。[机器证据](checks.json)汇总结果，[原始输出](checks.log.gz)保留隔离检查日志和完整工作流结果。

| 检查 | 结果 |
|---|---|
| 冻结锁文件安装、CLI 构建及 lint | 退出 0 |
| pnpm run test:docs | 退出 0，62 组双语配对一致 |
| pnpm run test:tools | 118 项 Node 和 270 项 Vitest 测试通过，无失败或跳过 |
| pnpm run test:acceptance:workspace | complete，145 项命令结果均符合预期退出码 |
| pnpm run test:acceptance:notes | 两种模式均 complete，双语 91 项、英文 75 项命令结果均符合预期退出码 |
| 文档中的 Git 读取与导出命令 | 两段均实际执行，导出的 891 份文件逐份 SHA-256 相等，共 91,228,550 字节 |

独立引用对照覆盖 68 份 Markdown 中的 280 处引用，91 个原目标均可从 Git 读取，固定版本、路径和 git show 标题准确。本批原引用没有片段锚点。整仓验收另外逐项验证所有目标，并在 no-local clone 后读取三类材料。

127 份保护文件全部字节不变，包含封存 Notes、许可、署名、交付资源和历史账本。原有功能补丁可以不改一字地应用到纯候选树，重建实际混合工作区：原有八份工作文件字节不变，两份根 README 仅叠加本批导航和检查绑定改动。原有 CLI README 及诊断功能工作没有纳入候选。

混合工作区构建和 lint 通过；只确认本批文案修正后，文档检查仍仅因原有根与 CLI README 两组配对失同步而退出 1。没有重跑完整 test:all、26 路径接入矩阵、安装包验收、远程 CI 或其他平台检查。

## Act 与 Fresh Review

Fresh Review 独立确认了留档字节、引用身份、保护文件及原有工作的隔离。三处现行文案已修正：新接入验收报告归项目记录，记录链接验收明确当前归属，Legacy Note 使用现行维护工具描述。最终证据补审确认修正与结果准确，没有阻塞问题；机器摘要中的范围计数也已按审查同步。历史设计批准和验收边界保持不变，缺少的 Agent 用户旅程及后置插件不属于本次退役；工作区缩小不代表 Git 历史或克隆体积同比下降。
