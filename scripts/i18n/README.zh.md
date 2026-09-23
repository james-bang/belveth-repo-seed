---
description: "检查双语文档，确认已审查内容，并对照最后确认的正文查看变化。"
---

# 双语维护工具

[English](README.md) | 中文

## 摘要

检查双语文档，确认已审查内容，并对照最后确认的正文查看变化。

## 目录

- [维护流程](#workflow)
- [职责与配置](#internals)
- [验证](#validation)

<a id="workflow"></a>

## 维护流程

范围、翻译审查及 Git 恢复的持久性要求由[配对规则](../../docs/i18n/README.zh.md)维护。从仓库根目录运行稳定工具入口（或宿主定义的别名），将 `<pair>` 替换为范围内文档路径：

```sh
node --import tsx scripts/i18n/verify-translation-pairing.ts <pair>
```

任一语言都可以先修改。日常 agent 工作直接对照确认基线核对改动正文。用户要求简报或调用扩展流程时，使用 `node --import tsx scripts/i18n/gen-translation-brief.ts <pair>` 对照最后确认版本查看变化；显式指定的配对已经同步、不完整或超出范围时，该请求会失败。审查并更新另一侧后再确认：

```sh
node --import tsx scripts/i18n/verify-translation-pairing.ts --write <pair>
```

检查不修改配对。确认会写入 该配对的 sidecar，并将精确内容保存到本地 Git 对象数据库及快照引用。两篇文档与记录应一起提交。历史对象缺失时会报错，需从持有它的仓库恢复。结构和哈希检查不能证明语义忠实。

简报命令输出变化上下文，不翻译正文。显式请求与自动发现都会报告已记录配对的格式错误或文件缺失。可选的 --apply 参数仅对符合条件的纯代码围栏变更写入另一侧；审查与确认仍需单独完成。

<a id="internals"></a>

## 职责与配置

[verify-translation-pairing.ts](verify-translation-pairing.ts)编排检查与确认。[translation-pairing.ts](translation-pairing.ts)负责范围和结构比较，[translation-pairing-record.ts](translation-pairing-record.ts)负责记录路径与解析，[translation-pairing-git.ts](translation-pairing-git.ts)负责 Git 内容读取与快照。

[gen-translation-brief.ts](gen-translation-brief.ts)加载确认正文，通过 [translation-brief.ts](translation-brief.ts)生成简报。[translation-links.ts](translation-links.ts)检查链接目标语言，并为比较规范化目标。[translation-pairing.manifest.json](translation-pairing.manifest.json)定义 `include`、`ignore` glob 及显式 `excluded` 例外。纳入规则匹配英文基准路径，三个文件共用该范围。`ignore` 跳过活动维护但允许已有三件套；`excluded` 禁止译文与 sidecar。范围变更须按配对约定审查。

<a id="validation"></a>

## 验证

同目录的[配对](translation-pairing.spec.ts)、[简报](translation-brief.spec.ts)和[链接](translation-links.spec.ts)测试通过宿主工具测试命令执行，覆盖配对与范围、已提交及未提交内容恢复、单侧变化、对象缺失和机械更新。同时运行宿主文档聚合检查，其配置范围必须包括宿主承诺双语维护的每篇文档。

[测试样例清理](test-fixture-cleanup.ts)供本目录测试使用，在删除临时目录前先解除符号链接或 Windows junction，避免沿链接删除外部内容。该辅助模块没有独立命令。

<a id="dev-note"></a>

## 配对合并与提示词工具

按[合并配置](merge-setup.zh.md)显式注册 Git，了解恢复与撤销。[合并核心](translation-pairing-merge.ts)及其 Git 测试保留正文冲突并拒绝无法验证的记录。对停止的合并运行 `node --import tsx scripts/i18n/merge-translation-pairing.ts --resolve`，仍需审查与确认。

[提示词渲染](translation-prompt.ts)组装两个翻译方向并解析三段响应；`node --import tsx scripts/i18n/verify-translation-prompt.ts` 检查约定与记录样例，不调用模型。保留的测试包含可运行请求与响应快照，使用随附术语。

## 开发备注

无。
