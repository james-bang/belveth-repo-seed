# Pack 入口片段修订验收

- 日期：2026-09-24。
- 目标：`44879965af330678e7f7e9b80cb9aa83eb7b596c` 基础上的前序静态契约实施工作区，以及本轮未提交修订；活动目标和补丁由[迁移清单](../../../files.json)追溯。
- 依据：本任务中确认的 `entrance-snippet.md` 命名与修订方案；i18n 范围不在本轮。

## 来源与归属

| 修订前内容 | 处理与新归属 |
|---|---|
| CLI README 中两句 AGENTS.md 入口正文 | 原样迁入 [entrance-snippet.md](../../../../packages/cli/assets/packs/codebase-wiki/.belveth/entrance-snippet.md) 的唯一 Markdown 代码块 |
| README 的默认／嵌套路径调整及公共契约定位说明 | 移入片段使用说明；明确最终链接相对宿主根 AGENTS.md |
| README 的手动接入步骤 | 保留通用操作，链接 Pack 片段，删除重复正文 |
| README 的按任务阅读及文件名不自动加载规则说明 | 由已有 [Pack 契约](../../../../packages/cli/assets/packs/codebase-wiki/.belveth/SCHEMA.md)继续拥有 |
| Pack 首次接入导航 | 契约增加指向入口片段的任务路由；日常查阅不要求读取片段 |

[修订前 README 快照](before-cli-README.md.txt)保留本轮来源。每个 Pack 拥有自己的入口正文，CLI README 只链接归属，避免未来多个 Pack 的指令混杂。本轮没有新增其他 Pack 或通用注册协议。

## 交付与维护

片段随现有 Pack 文件树复制到 `<content.dir>/.belveth/entrance-snippet.md`，无运行时代码改动。只将片段中的 Markdown 块合入根 AGENTS.md，按实际内容目录改写链接并核对目标；seed 不合并根指令，不更新已有片段。现有双语 README 与决定记录保持同步，未扩展 i18n 或 Markdown 检查清单。

## 验证

入口正文已与修订前 README 中的代码块逐字比较；seed、Pack reader 及两份范围清单与本轮开始时哈希相同。9 个本轮活动追溯目标已从原文与零上下文补丁重建并逐字节匹配。

| 检查 | 结果 | 证据 |
|---|---|---|
| `pnpm run lint` | 根与两包类型检查通过 | [日志](lint.log) |
| `pnpm run test:tools` | Legacy 313 项、CLI 107 项通过，CLI 0 跳过 | [日志](tools.log) |
| `pnpm --filter @belveth/cli test:acceptance:package` | tarball 独立安装通过，三种内容根的交付和手动合入目标有效 | [结果](package-acceptance.json)、[日志](package-acceptance.log) |
| `pnpm run test:docs` | 前置链接、排版、预算及 Skill 检查通过；全量双语被范围外新增文件阻断 | [完整日志](docs.log) |
| 本轮 3 组双语配对与来源追溯 | 定向检查通过；能力归属受同一新增文件阻断 | [续跑日志](remaining-docs.log) |
| Notes 分类、格式、冻结保护及翻译提示检查 | 全部通过 | [续跑日志](remaining-docs.log) |

独立安装检查包内片段字节、README 与 Pack 路由，并从实际交付片段提取入口，按说明对 `wiki`、`knowledge`、`docs/knowledge` 重设根 AGENTS.md 链接；查阅和维护目标均存在，重复 seed 保留合入后的宿主指令。另以自定义片段验证 dry-run 与重跑均不覆盖。该场景由测试程序模拟维护者的显式合入操作，不声称 seed 自动合并或完成新的独立 Agent 演练。

执行环境为 Linux、Node.js `v24.15.0`、pnpm `11.7.0`。使用本机已安装的固定 pnpm 和正常本地子进程环境完成验证；没有为沙箱限制修改产品代码或测试断言。

范围外新增的 `packages/legacy/docs/AGENTS.zh.md` 在本轮初始快照中不存在，文件修改时间为 `2026-09-24 14:42:18 +0800`。当前双语清单明确排除其英文源且禁止中文副本，能力清单也没有声明该材料归属，因此全量文档检查和能力检查均失败。本轮保留该文件，不删除无关工作或修改 i18n／能力清单来消除失败；不能宣称整个工作区文档总检通过。

本轮不提交、推送或发布包；前序 [验收记录](../acceptance.md)和原始输出保持原版本含义。
