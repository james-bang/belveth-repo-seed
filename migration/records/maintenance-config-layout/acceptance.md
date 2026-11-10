# 维护工具 TypeScript 配置归位验收

日期：2026-11-10。基线：ebbc3ea4deca3e1daa43f82e623b871d8bb0923f。范围是本仓库维护配置与验收入口；本记录不刷新来源迁移账本、补丁或旧证据。

## Plan

根目录不保留仅供维护脚本使用的配置。[维护工具](../../../scripts/maintenance/README.zh.md)维护自己的 TypeScript 配置，根 lint 命令显式选择它，并继续调用 CLI 包的类型检查。成功标准是编译选项与现有输入保持一致、独立仓库及新 clone 可以运行检查、维护脚本的类型错误会使公开入口失败，以及原有未提交改动和冻结历史保持字节不变。

## Do

- 将根配置归入 [scripts/maintenance/tsconfig.json](../../../scripts/maintenance/tsconfig.json)，仅将相对 include 从 `scripts/**/*.ts` 调整为本目录的 `**/*.ts`，不保留根配置转发文件。
- 根 [lint 入口](../../../package.json)通过 `--project` 选择维护配置，CLI 包配置与发布文件清单保持不变。
- [整仓验收](../../../packages/cli/tests/workspace-acceptance.ts)停止复制根配置，检查新 clone 的配置位置，并通过真实根 lint 检查正常输入、拒绝一份未被 CLI 导入的错误维护脚本，再删除该脚本并确认恢复。
- 同步维护工具双语说明及[既有目录归属决定](../../../.agents/notes/implemented/process/2026-11-09-test-and-maintenance-layout.zh.md)，确认这两组配对。不新增、归档或删除 Note。

## Check

Linux、Node v24.15.0、pnpm 11.7.0。隔离副本由基线加本批明确列出的改动组成，不含原有未提交工作。依赖按冻结锁文件独立安装，165 个包全部复用本地缓存，未下载新包；官方 registry 选择仅作用于验证进程。

| 检查 | 本批隔离副本结果 |
|---|---|
| pnpm run build:cli | 通过 |
| pnpm run lint | 通过 |
| pnpm run test:docs | 通过，58 组配对一致 |
| pnpm run verify-migration | 通过 |
| pnpm run test:tools | 118 项 Node 测试、270 项 Vitest 测试通过，零失败 |
| pnpm run test:acceptance:workspace | 63 项命令结果符合预期，complete 为 true |

迁移前后直接比较 tsc 的解析结果：编译选项相同，全部 235 个输入文件相同，其中维护目录的直接输入是 capability-exit.ts、verify-capabilities.ts、verify-migration.ts 和 verify-resources.ts。独立审查也通过 TypeScript API 核对了相同结果。

新 clone 的根 lint 对正常输入退出 0，对未被 CLI 导入的错误维护脚本退出 2，并报告该脚本路径；删除样例后退出恢复为 0。[原始检查输出](checks.json.gz)保留命令结果、整仓验收逐项输出、编译输入对照和安装环境处理记录。

实际混合工作区的构建、lint 退出均为 0。其文档检查退出为 1，报告根 README 及 CLI README 两组原有双语配对未确认。没有确认这些配对，也没有修改原有十项工作；本批隔离副本的通过结果不代表混合工作区全部检查通过。

第一次隔离运行借用了工作区的 node_modules 软链接，pnpm 在执行项目构建前尝试修复安装状态，并因无终端确认而退出。移除副本的两条依赖软链接、按锁文件独立安装后，正常执行项目检查；没有调整项目规则或全局包管理器配置。

## Act 与 Fresh Review

独立审查核对本批范围、配置解析、类型输入、调用入口、负例清理及双语语义。一项非阻塞文案发现已修正：既有 Note 不再声称验收断言完全不变，保留结果路径、退出语义和权限覆盖保证。审查者补审了最终文案、原始运行结果及逐项保真对照，结论为无阻塞问题。

修改前记录了原有 10 项未提交工作的哈希和 1044 份保护文件的哈希，保护范围包含全部既有迁移材料、封存 Notes、交付资源、许可与宿主清单。验证后逐项核对均字节一致。提交范围由明确文件清单限定，原有未提交工作不属于本批提交范围。

本次未运行完整 test:all、独立 Notes 生命周期、接入矩阵、安装包验收、远程 CI 或其他平台验证。实际混合工作区没有重跑 test:tools；工具测试结果来自本批隔离副本。
