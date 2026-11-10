# Agent Note: 跨语言模块接入

Status: implemented

[English](2026-09-15-cross-language-adoption.md) | 中文

## 问题

[Notes/i18n 解耦决定](2026-09-22-notes-i18n-decoupling.zh.md)局部替代本记录中强制双语 Notes 与保留 i18n 的要求。这些条款描述原组合；当前语言形式和退出规则由该决定维护。下文独立的生命周期、历史、归属及采用理由继续有效。

可复用 seed 必须区分宿主事实、模板和自身迁移工具。整仓复制可能强加未选择模块的规则，或以文档检查替换业务命令。

## 决定

内容模块使用公共文档方法，宿主代码保留自身语言与验证命令。[最小组合决定](2026-09-18-minimal-capability-adoption.zh.md)部分替代强制双语组合：公共文档和 Guide 可以不采用 i18n。[能力推广决定](2026-09-18-capability-rollout.zh.md)将独立采用扩展至其他普通内容模块和开发方法；Notes 保留 i18n。模块按显式清单接入。[仓库维护工具](../../../../scripts/maintenance/README.zh.md)与[接入样例](../../../../packages/repo-seed/tests/acceptance/adoption/README.zh.md)具有独立源码归属；[来源引入留档](../../../../docs/records/source-import/README.zh.md#archive)保留历史证据。Git 配对驱动显式配置，不由依赖安装自动注册。

## 考虑过的替代方案

**先建立完整样例再提取模块：**未选，因为样例假设可能混入模板，独立选择的组合仍需验证。每个模块先适配和验证，再进行组合验收。

**交付 DSH 生成器及 TypeScript 业务文档检查：**未选，因为它们将宿主绑定到产品运行时或语言。来源参考仍可读取，宿主提供自身业务检查。

## 后果

接入需要审查配置合并并填写模板。来源快照留在 seed 中作证据；采用的方法按[独立方法决定](2026-09-16-independent-adopted-methods.zh.md)保持自足。机械检查不能证明语义忠实或业务正确，Python 样例展示二者区别。[Notes 生命周期](2026-09-15-notes-lifecycle.zh.md)继续独立维护冻结记录规则。

## 验证

[接入验收](../../../../packages/repo-seed/tests/acceptance/adoption/acceptance.ts)覆盖所选组合、干净依赖安装、业务回归及检查绕过负例。[首版报告](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ffirst-release%2Ffinal-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/first-release/final-acceptance.md")维护实际证据与限制，[已验收设计](../../../../docs/records/source-import/README.zh.md?ref=7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23&path=migration%2Fdesigns%2Fcompleted%2F2026_09_15-03-%E6%9C%80%E5%90%8E%E4%B8%80%E6%89%B9%E8%BF%81%E7%A7%BB%E4%B8%8E%E9%A6%96%E7%89%88%E9%AA%8C%E6%94%B6%E8%AE%BE%E8%AE%A1.md#archive "git show 7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23:migration/designs/completed/2026_09_15-03-最后一批迁移与首版验收设计.md")维护范围。
