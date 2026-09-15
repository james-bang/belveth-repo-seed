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

范围、翻译审查及 Git 恢复的持久性要求由[配对规则](../../docs/i18n/README.zh.md)维护。从仓库根目录检查本模块页面：

```sh
pnpm run verify-translation-pairing scripts/i18n/README.md
```

任一语言都可以先修改。使用 `pnpm run gen-translation-brief scripts/i18n/README.md` 对照最后确认版本查看变化；显式指定的配对已经同步、不完整或超出范围时，该请求会失败。审查并更新另一侧后再确认：

```sh
pnpm run verify-translation-pairing --write scripts/i18n/README.md
```

检查不修改配对。确认会写入 README.i18n.yaml，并将精确内容保存到本地 Git 对象数据库及快照引用。两篇文档与记录应一起提交。历史对象缺失时会报错，需从持有它的仓库恢复。结构和哈希检查不能证明语义忠实。

简报命令输出变化上下文，不翻译正文。可选的 --apply 参数仅对符合条件的纯代码围栏变更写入另一侧；审查与确认仍需单独完成。

<a id="internals"></a>

## 职责与配置

[verify-translation-pairing.ts](verify-translation-pairing.ts)编排检查与确认。[translation-pairing.ts](translation-pairing.ts)负责范围和结构比较，[translation-pairing-record.ts](translation-pairing-record.ts)负责记录路径与解析，[translation-pairing-git.ts](translation-pairing-git.ts)负责 Git 内容读取与快照。

[gen-translation-brief.ts](gen-translation-brief.ts)加载确认正文，通过 [translation-brief.ts](translation-brief.ts)生成简报。[translation-links.ts](translation-links.ts)提供链接比较与改写。[translation-pairing.manifest.json](translation-pairing.manifest.json)列出精确路径例外；修改范围前先核对所属规则。

<a id="validation"></a>

## 验证

同目录的[配对](translation-pairing.spec.ts)、[简报](translation-brief.spec.ts)和[链接](translation-links.spec.ts)测试通过 `pnpm run test:tools` 执行。[隔离验收流程](../../migration/scripts/README.zh.md)验证已提交及未提交内容恢复、单侧变化、对象缺失和机械更新。

<a id="dev-note"></a>

## 配对合并与提示词工具

按[合并配置](merge-setup.zh.md)显式注册 Git，了解恢复与撤销。[合并核心](translation-pairing-merge.ts)及其 Git 测试保留正文冲突并拒绝无法验证的记录。对停止的合并运行 `pnpm run resolve-translation-pairing-conflicts`，仍需审查与确认。

[提示词渲染](translation-prompt.ts)组装两个翻译方向并解析三段响应；`pnpm run verify-translation-prompt` 检查约定与记录样例，不调用模型。保留的测试包含可运行请求与响应快照，仅按 seed 术语适配。

## 开发备注

无。
