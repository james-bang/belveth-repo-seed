# Agent Note: 测试与维护工具的目录归属

Status: implemented

[English](2026-11-09-test-and-maintenance-layout.md) | 中文

[测试维护决定](../testing/2026-11-10-test-maintenance-scope.zh.md)部分替代下述独立包安装入口和分开的总检查编排。`test:acceptance:package` 共用一次安装并保留宿主与 Wiki 两类场景；根目录与包内 `test:all` 共用仓库总入口。维护工具归属、不同场景覆盖、clone 恢复及权限缺口报告继续有效。

## 问题

CLI 同时使用 test 和 tests 目录，两份 package-acceptance 入口覆盖不同的安装后行为。工作区命令转调名称不同的包命令。仓库维护工具也放在测试目录下，难以区分检查真实宿主的程序与构造临时场景的程序。

## 决定

[CLI 测试](../../../../tests)维护可执行测试、安装检查、接入场景与整仓恢复验收。领域单元测试及纯测试辅助材料按[测试源码分离决定](2026-11-10-test-source-separation.zh.md)归 CLI 测试树；正式检查样例继续留在消费方实现旁。[维护工具](../../../../scripts/maintenance/README.zh.md)维护资源验证和只读宿主退出预检，其单元测试归入 CLI 测试树。维护工具与验收样例仅供本仓库使用。[单一根包提案](../../proposed/architecture/2026-11-12-single-root-package.zh.md)维护统一 [TypeScript 配置](../../../../tsconfig.json)，显式纳入源码、测试及维护工具。类型归属跟随实际包边界，维护工具继续仅留仓库，其类型错误负向对照证明根 lint 覆盖该范围。

工作区与包使用相同验收命名：test:acceptance:wiki-package 检查安装后的 Wiki 契约及文件保护；test:acceptance:host-package 检查安装后的聚合行为与宿主边界；test:acceptance:workspace 检查独立仓库及新 clone 恢复。Notes 和接入验收保留原名。旧的歧义验收名称不保留转发别名。结果路径、退出语义与权限覆盖报告保持不变。

根 test:all 包含整仓恢复与仓库检查。包 test:all 执行包检查，并保留 passed、failed 和 uncovered 报告。仓库文档检查直接调用已构建的 CLI，不要求首次构建前创建的 bin 链接。整仓样例复制仓库维护工具，使 clone 恢复演练实际命令。

本决定部分替代[脚本职责决定](2026-09-22-script-responsibility-layout.zh.md)中的命名与维护工具测试位置。其交付分离、直接导入、来源追溯、宿主无写入及历史保护理由继续有效。没有 Note 满足归档或合并条件。固定来源快照、历史补丁及封存 Notes 保持不变；历史 Markdown 链接跟随移动后的当前目标。

## 曾考虑的替代方案

**保留两个测试目录并增加命令别名：**继续保留歧义，并增加需要维护的入口。

**删除一套安装验收：**Wiki 与宿主验收保护不同的行为，共用打包过程不代表断言冗余。

**随 CLI 交付仓库维护工具：**真实宿主使用安装后的可执行文件与选定资源，仓库退出流程及其测试有独立归属。

## 后果

维护者使用单一测试树与明确的验收名称。直接使用源码路径的调用方需要更新。运行时行为、安装资源、宿主配置与保留历史保持不变。双语导航、TypeScript 输入和测试发现跟随移动文件。来源署名与冻结迁移证据遵循[收束决定](2026-11-09-source-import-closure.zh.md)。[实施记录](../../../../docs/records/source-import/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Ftest-layout%2Facceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/test-layout/acceptance.md")维护实际验证与剩余边界。
