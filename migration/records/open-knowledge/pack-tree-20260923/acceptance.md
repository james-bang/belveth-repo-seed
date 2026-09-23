# 内置 Pack 文件树验收

## 1 实现与基线

[已验收设计](../../../designs/completed/2026_09_23-02-内置Pack文件树解耦设计.md)已实施。维护入口为 [codebase-wiki 资源目录](../../../../packages/cli/assets/packs/codebase-wiki/)，[pack.ts](../../../../packages/cli/src/pack.ts) 仅递归读取文件，[seed.ts](../../../../packages/cli/src/seed.ts) 将相对路径映射到 content.dir 并沿用现有写入流程。配置仍生成，Skills 未修改。

迁移以当前 CLI 实际生成结果为依据；[迁移前 pack.ts](before-pack.ts.txt)保留内容常量与 YAML 生成逻辑。[迁移前哈希](before-hashes.json)与[迁移后哈希](after-hashes.json)覆盖配置、12 份 Pack 资源和 3 份 Skill 文件，共 16 份，路径与 SHA-256 完全一致。对应初始资源原文保存在本目录的 before/wiki 树，每份以 `.txt` 保存，避免将历史样例纳入当前知识内容扫描。

## 2 验证结果

| 场景 | 结果 |
|---|---|
| 等价迁移 | 两次初始化的全部 16 份文件路径和字节一致，没有修改首页、日志、模板或目录描述 |
| 内容编辑 | 隔离复制安装布局后直接修改 OVERVIEW、新增隐藏目录模板；不重新构建即可生成修改后的内容 |
| 内容根与执行目录 | 自定义 content.dir 为 knowledge，从其他工作目录调用，目标位置正确 |
| 资源失败 | 缺失、不可读资源及符号链接均被拒绝；不可读资源触发 CLI 退出 2，目标项目无写入 |
| 字节与隐藏目录 | 读取器保留 CRLF 与非文本字节；不忽略 .belveth 目录 |
| 既有契约 | 原有预览、重复运行保护、路径冲突、部分失败恢复、Schema 与 lint 测试继续通过 |
| 仓库外安装 | npm 安装本地 tarball，包含 12 份资源，其中 10 份位于隐藏目录；安装后的 seed 输出仍与迁移基线一致 |
| 安装后检查 | 生成的首页与日志通过 lint，2 份文档无诊断或执行问题 |

`pnpm run lint` 通过；`pnpm run test:tools` 的原工具测试与 17 项 CLI 测试通过，见[原始输出](tools.log)。独立安装通过 `pnpm --filter @belveth/cli pack` 与 `npm install --prefix <temporary-tools> <tarball>` 完成；[安装结果汇总](summary.json)保留 tarball SHA-256、逐资源哈希和 lint 结果，[打包清单](pack.log)、[seed 输出](installed-seed.json)及[lint 输出](installed-lint.json)可复核。

## 3 范围与限制

环境延续 Linux、Node.js v24.15.0、pnpm 11.7.0，包版本仍为本地未发布的 @belveth/cli@0.1.0。本次不重跑 Agent 内容生成：资源、Skills 与 lint 语义未变，以完整字节对比验证内容保持，第一阶段实际生成／刷新证据由[既有验收](../cli-acceptance-20260923/acceptance.md)记录。

本地自定义 Pack、已有内容升级、模板引擎和 AGENTS.md 知识入口不属于本轮实现。重新打包交付后的新初始化使用新资源；已有文件仍保留，不会因资源变更被覆盖。未发布 npm、未推送代码。
