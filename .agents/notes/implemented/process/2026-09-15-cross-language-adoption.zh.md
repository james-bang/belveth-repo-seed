# Agent Note: 跨语言模块接入

Status: implemented

[English](2026-09-15-cross-language-adoption.md) | 中文

## 问题

可复用 seed 必须区分宿主事实、模板和自身迁移工具。整仓复制可能强加未选择模块的规则，或以文档检查替换业务命令。

## 决定

内容模块共享文档与双语工具，宿主代码保留自身语言和验证命令。模块按显式清单接入。迁移专用工具及 Python 验收样例归 migration/scripts，可复用工具留在 scripts。Git 配对 driver 显式配置，不通过依赖安装注册。

## 考虑过的替代方案

**先建立完整样例再提取模块：**未选，因为样例假设可能混入模板，独立选择的组合仍需验证。每个模块先适配和验证，再进行组合验收。

**交付 DSH 生成器及 TypeScript 业务文档检查：**未选，因为它们将宿主绑定到产品运行时或语言。来源参考仍可读取，宿主提供自身业务检查。

## 后果

接入需要审查配置合并并填写模板。来源快照留在 seed 中作证据；采用的方法按[独立方法决定](2026-09-16-independent-adopted-methods.zh.md)保持自足。机械检查不能证明语义忠实或业务正确，Python 样例展示二者区别。[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)继续独立维护冻结记录规则。

## 验证

[接入验收](../../../../migration/scripts/adoption-acceptance.ts)覆盖所选组合、干净依赖安装、业务回归及检查绕过负例。[首版报告](../../../../migration/records/first-release/final-acceptance.md)维护实际证据与限制，[已验收设计](../../../../migration/designs/2026_09_15-03-最后一批迁移与首版验收设计.md)维护范围。
