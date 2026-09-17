---
description: "检查相对链接、段落格式和文档预算，不改写源文件。"
---

# Markdown 检查

[English](README.md) | 中文

## 摘要

检查相对链接、段落格式和文档预算，不改写源文件。

## 目录

- [命令与范围](#usage)
- [实现与验证](#internals)

<a id="usage"></a>

## 命令与范围

从仓库根目录运行：

```sh
pnpm run verify-md-links
pnpm run verify-md-wrap
pnpm run verify-doc-budgets
```

链接和段落检查扫描根 README 与 AGENTS.md、docs/**/*.md、scripts/**/*.md、.agents/skills/**/*.md 、活动 .agents/notes/**/*.md、migration/*.md、migration/designs/**/*.md、migration/records/**/*.md 和 migration/scripts/**/*.md。链接检查要求本地目标和 Markdown 锚点存在，不请求外部网址。段落检查拒绝跨物理行的正文段落，保留表格、代码围栏等 Markdown 结构。

预算检查只读取 [doc-budgets.manifest.json](doc-budgets.manifest.json)，不覆盖全部文档。文件缺失、预算值无效或超出预算都会失败。三个命令均报告违规，失败时返回非零状态。修正报告指出的源文件或权威配置后，重新检查。

<a id="internals"></a>

## 实现与验证

[verify-md-links.ts](verify-md-links.ts)解析链接目标与锚点；[verify-md-wrap.ts](verify-md-wrap.ts)定位多行正文段落；[verify-doc-budgets.ts](verify-doc-budgets.ts)按空白分隔统计词数。链接和段落检查使用[公共辅助能力](../shared/README.zh.md)解析文档和发现文件。

[链接测试](verify-md-links.spec.ts)通过工具测试套件验证目标与锚点语义。[验收流程](../../migration/scripts/README.zh.md)验证公开聚合命令会拒绝断链、硬换行和预算超限。修改格式规则或预算时遵循[文档规范](../../docs/AGENTS.md)。

<a id="dev-note"></a>

## 开发备注

无。
