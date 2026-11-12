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

范围、翻译审查及 Git 恢复的持久性要求由[配对规则](../../../assets/references/i18n/maintenance.zh.md)维护。从仓库根目录运行稳定工具入口（或宿主定义的别名），将 `<pair>` 替换为范围内文档路径：

```sh
repo-seed i18n check <pair>
```

任一语言都可以先修改。日常 agent 工作直接对照确认基线核对改动正文。用户要求简报或调用扩展流程时，使用 `repo-seed i18n brief <pair>` 对照最后确认版本查看变化；显式指定的配对已经同步、不完整或超出范围时，该请求会失败。审查并更新另一侧后再确认：

```sh
repo-seed i18n confirm <pair>
```

检查不修改配对。确认会写入 该配对的 sidecar，并将精确内容保存到本地 Git 对象数据库及快照引用。两篇文档与记录应一起提交。历史对象缺失时会报错，需从持有它的仓库恢复。结构和哈希检查不能证明语义忠实。

简报命令输出变化上下文，不翻译正文。显式请求与自动发现都会报告已记录配对的格式错误或文件缺失。可选的 --apply 参数仅对符合条件的纯代码围栏变更写入另一侧；审查与确认仍需单独完成。

<a id="internals"></a>

诊断标明受影响的源文、译文或一致性记录文件。链接语言违规保留原链接行号，整份文件的一致性与配对比较使用第 1 行。审查后的漂移通过 repo-seed i18n confirm 确认。列表模式不输出问题，暂存检查读取索引中的字节，不修改文件或索引。

## 职责与配置

[verify-translation-pairing.ts](verify-translation-pairing.ts)编排检查与确认。[translation-pairing.ts](translation-pairing.ts)负责范围和结构比较，[translation-pairing-record.ts](translation-pairing-record.ts)负责记录路径与解析，[translation-pairing-git.ts](translation-pairing-git.ts)负责快照保留与合并输入选择。[Workspace Git 访问](../workspace/git.ts)读取索引/对象字节，写入对象时不登记配对 refs。

[gen-translation-brief.ts](gen-translation-brief.ts)加载确认正文，通过 [translation-brief.ts](translation-brief.ts)生成简报。[translation-links.ts](translation-links.ts)检查链接目标语言，并为比较规范化目标。[repo-seed-config.yml](../../../assets/repo-seed-config.yml) 的 `i18n` 分区定义 `include`、`ignore` glob 及显式 `excluded` 例外。纳入规则匹配英文基准路径，三个文件共用该范围。`ignore` 跳过活动维护但允许已有三件套；`excluded` 禁止译文与 sidecar。范围变更须按配对约定审查。

i18n 分区可通过 terminology 与 prompt 指定项目相对输入。Agent、简报及提示词检查共用选定术语，整篇参考及提示词检查使用选定模板。默认路径为 .agents/references/i18n/terminology.md 与 .agents/references/i18n/translation-prompt.md；显式输入完整替换默认值，仅在解析后的文件仍处于项目内时允许经过符号链接；缺失、不可读、越界、悬空及循环输入均失败。配置加载与资源写入仍拒绝符号链接。brief 不读提示词。check-prompt 可在无配置时校验默认文件，已提供的坏配置仍失败；仓库检查通过 --project 显式选择包 assets。

<a id="validation"></a>

## 验证

[开发验证](../../../README.zh.md#validation)覆盖配对与范围、已提交及未提交内容恢复、单侧变化、对象缺失和机械更新。同时运行宿主文档聚合检查，其配置范围必须包括宿主承诺双语维护的每篇文档。

<a id="dev-note"></a>

## 配对合并与提示词工具

按[合并配置](merge-setup.zh.md)显式注册 Git，了解恢复与撤销。[合并核心](translation-pairing-merge.ts)及其 Git 测试保留正文冲突并拒绝无法验证的记录。对停止的合并运行 `repo-seed i18n merge --resolve`，仍需审查与确认。

[提示词渲染](translation-prompt.ts)组装两个翻译方向并解析三段响应；`repo-seed i18n check-prompt` 检查约定与记录样例，不调用模型。保留的测试包含可运行请求与响应快照，使用随附术语。

## 开发备注

无。
