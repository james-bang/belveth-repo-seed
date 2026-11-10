---
description: "项目协作入口与根配置迁移的执行证据。"
---

# 协作配置验收

[English](acceptance.md) | 中文

## 范围与状态

日期：2026-11-10。基线：507022aa2303bbfba13e4a8a5259503af7ceaf7c。隔离的本批候选变更通过下述检查。独立 Fresh Review 已通过，没有遗留阻断问题。[结构化结果](checks.json)记录受测输入哈希，[原始证据](checks.log.gz)保留原始命令日志、全部接入命令结果与选定的负例输出。重复的成功清单与生命周期快照留在日常产物中，证据选集记录来源文件哈希。

## Plan

成功标准是提供一个按任务组织的协作入口，将根配置收拢到 .agents/config，同步读取方与交付资源。新旧宿主必须保留设置，在初始化写入前拒绝旧根布局，保留相对项目根的范围、暂存配对、Git 合并与普通 clone 恢复。无关工作、署名及冻结历史须完整保留。

## Do

将四份仓库设置与三份交付清单迁入 .agents/config，保留文件名与独立领域格式。增加本仓库及宿主的双语协作入口，接通根指令与 Pack 接入路径。CLI 补齐缺失的宿主入口，保留已有导航，根指令仍须显式接入。Wiki 内部契约与模板、根 .belvethignore、项目文档与工程记录继续遵循原归属。

同步修改 CLI 配置、Markdown 范围与预算、双语检查与简报、暂存读取、合并驱动范围及包与资源样例。seed 与 lint 拒绝残留根 .belveth 的布局，不回退旧配置；宿主按[迁移流程](../../../packages/repo-seed/README.zh.md#configuration-layout)移动实际设置并审查冲突。

## Check

Linux、Node.js v24.15.0、pnpm 11.7.0。源码与配置输入哈希匹配检查点 73b06065227eb7dd26aa03c103023f027c5bd4a9。报告补齐后单独检查最终文档。

| 命令 | 实际结果 |
|---|---|
| pnpm install --frozen-lockfile --offline | 退出 0；保留首次安装的未构建入口警告，后续构建与安装验收验证实际入口 |
| pnpm run build:cli | 退出 0 |
| pnpm run lint | 退出 0 |
| pnpm run test:docs | 退出 0；71 组配对，报告检查 274 个文件；交付链接与配对通过 |
| pnpm run test:tools | 退出 0；119 项 Node、270 项 Vitest 测试，无失败或跳过 |
| pnpm run test:acceptance:host-package | 退出 0；39 条命令，安装后的协作入口断链对照被识别 |
| pnpm run test:acceptance:wiki-package | 退出 0；10 项检查，真实 tarball、三种内容根，每种内容根检查 90 个资源链接与锚点 |
| pnpm run test:acceptance:notes | 退出 0；双语 91 条、纯英文 75 条命令 |
| pnpm run test:acceptance:adoption | 退出 0；26 种新旧宿主接入全部完成，共 5495 条命令 |
| pnpm run test:acceptance:workspace | 退出 0；116 项预期退出结果一致，包含独立 clone 与恢复 |

七份迁移配置均保留原有值；三份字节一致，四份只新增协作 README 扫描或配对入口。SHA-256 比较确认 41 份许可、冻结历史、既有记录与运行样例字节不变。原九份已跟踪文件中的既有未提交改动，以及一份未跟踪诊断测试，保留在工作区，不纳入本批提交。三方合并在必要路径适配后保留原有 139 行非空新增；两份 CLI README 的冲突保留原先的文档优先快速接入。未跟踪测试只更新配置路径，原 wiki/lint.ts 字节完全不变。

## Act

检查与审查修正了 Git driver 样例的旧资源复制路径、活动提案残留的根目录归属，以及本批测试变量与既有工作的重名冲突。安装后的 Wiki 验收检查适配过的 sidecar 注释，并独立计算 Git blob 哈希，同时保留 Markdown 和 Pack 字节一致检查。领域清单 Note 继续活动，通过交叉引用标明部分替代；没有 Note 被归档或删除。已审查的本批内容独立准备为范围限定提交，不发布。

## 验证边界

混合工作区构建与类型检查通过。文档聚合退出 1，仅涉及原有根 README 与 CLI README 两组尚未确认的配对；本批不确认、不提交这些原有功能文案。初期未补齐交付与样例时的失败，以及已修复的混合类型失败，保留在原始证据中。未直接调用 test:all 单一入口，各组成命令已分别执行。未运行远程 CI、其他操作系统或真实 Agent 阅读、知识质量和模型翻译验收；机械检查不证明这些结果。
