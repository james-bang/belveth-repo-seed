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
node --import tsx scripts/markdown/verify-md-links.ts
node --import tsx scripts/markdown/verify-md-wrap.ts
node --import tsx scripts/markdown/verify-doc-budgets.ts
```

链接和段落检查共用 [markdown-scope.manifest.json](markdown-scope.manifest.json)。宿主在 `include` 中声明仓库相对 glob，在 `ignore` 中声明扫描排除；两个数组均必填，`include` 必须非空。被排除的文档仍是有效的入站链接目标，锚点也继续检查。配置应覆盖全部采用材料和宿主正文；历史保护由所属能力负责。宿主在项目入口登记命令别名和聚合检查。链接检查要求本地目标和 Markdown 锚点存在，不请求外部网址。段落检查拒绝跨物理行的正文段落，保留表格、代码围栏等 Markdown 结构。

预算检查只读取 [doc-budgets.manifest.json](doc-budgets.manifest.json)，不覆盖全部文档。文件缺失、预算值无效或超出预算都会失败。三个命令均报告违规，失败时返回非零状态。修正报告指出的源文件或权威配置后，重新检查。

<a id="internals"></a>

只有[条件引用](conditional-links.ts)列出的专用 skill 精确链接，才可在对应可选模块入口不存在时缺少目标。入口或目标存在后照常检查目标和锚点。这用于独立交付的可选材料，不解析 Markdown 采用声明，也不豁免普通 skill 链接。

## 实现与验证

[verify-md-links.ts](verify-md-links.ts)解析链接目标与锚点；[verify-md-wrap.ts](verify-md-wrap.ts)定位多行正文段落；[verify-doc-budgets.ts](verify-doc-budgets.ts)按空白分隔统计词数。链接和段落检查使用 [Markdown 解析器](markdown.ts)和[仓库文件发现](../repository/repo-files.ts)。解析器向 Markdown 检查及 i18n 工具提供 GFM 解析、遍历、链接目标和标题；导入这些内部模块不会运行公开检查。修改解析行为前核对两类调用方，链接检查和双语结构比较都可能受影响。

[链接测试](verify-md-links.spec.ts)验证目标与锚点语义；[范围测试](markdown-scope.spec.ts)覆盖宿主路径、无效配置和指向排除历史的入站链接。修改这些工具后，运行宿主定义的工具测试和文档聚合检查。修改格式规则或预算时遵循[文档规范](../../docs/AGENTS.md)。

<a id="dev-note"></a>

## 开发备注

无。
