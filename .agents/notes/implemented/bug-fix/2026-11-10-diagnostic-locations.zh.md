# Agent Note: 可定位的诊断文件与行号

Status: implemented

[English](2026-11-10-diagnostic-locations.md) | 中文

## 问题

Wiki 问题报告相对内容根的文件名，公共 Markdown 问题却使用相对项目根的路径。聚合结果可能用两种名称表示同一文档；page.md 这样的名称也无法定位嵌套知识目录中的文件。

## 决定

公开 Wiki Diagnostic.file 相对选定项目根，包括项目规则、YAML 语法、Frontmatter、正文规则与 Markdownlint。内部规则选择与 Schema 匹配保留相对内容根的名称。Failure.path 与 Failure.base 保留独立的执行失败契约。文本与 JSON 使用同一组诊断。

[Wiki 契约](../../../../packages/cli/src/wiki/README.zh.md)维护当前行为。Wiki 运行时归属与统一 CLI 记录继续维护结构、宿主选择及失败保留理由；没有记录被完全替代、归档或删除。

## 曾考虑的替代方案

**保留混合路径基准：**组合检查或内容根嵌套时，问题位置含糊。

**让全部内部规则改用项目相对名称：**改变已按内容根工作的匹配语义。应在诊断输出边界转换公开位置。

## 后果

调用方可以相对选定宿主打开诊断文件。原先依赖 Wiki 内容相对名称的调用方需采用已声明的项目相对契约。Schema 模式、检查文件范围、部分失败行为与宿主正文保持不变。

## 验证

CLI 与聚合测试比较默认、嵌套内容根下的路径，并覆盖 YAML、Schema、Markdownlint 和项目规则。真实宿主与 Wiki 包安装验收验证交付后的可执行文件。这些检查不证明内容质量或未经测试系统的行为。
