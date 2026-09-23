# 脚本文档验收

2026-09-15，M16 本地验收通过。调整范围见[差异记录](../../changes.md#脚本分层说明与检查覆盖m16)，原第一批结果保留在[历史验收报告](../batch-one/acceptance.md)。

## 证据

清单 SHA-256：`256ee94d806858e0d167a5e4cea321138f876014e2940897a68eeea908641225`。隔离副本基线：`d97fc1c094b72909554a668351cc170e1ec8f62a`；它是临时 Git 仓库提交，不是 seed 工作区提交。运行环境：Linux，Node.js `v24.15.0`。

[完整运行结果](scripts-readme-acceptance-results.json)记录 34 次命令执行，其中 13 次预期失败均正确拒绝，最终聚合检查恢复通过。成功后的隔离目录已由验收程序清理。

| 验证 | 结果与范围 |
|---|---|
| test:docs | 六项全部通过；44 个 Markdown 文件、9 组双语配对、2 个预算文件、1 组调用策略及迁移清单 |
| lint | TypeScript 类型检查通过 |
| test:tools | 6 个测试文件、128 个测试通过 |
| test:acceptance | 独立 Git 仓库中的维护、确认、旧内容恢复及原有负例通过；新增 scripts/shared/README.md 断链与硬换行均由聚合命令拒绝 |
| 文档审查 | 六组 README 中英含义与结构对应；职责、命令、副作用和边界对照源码与运行结果核对 |

## 双语行数

| 页面 | 英文/中文物理行数 |
|---|---|
| [scripts](../../../packages/legacy/scripts/README.md) | 59/59 |
| [scripts/i18n](../../../packages/legacy/scripts/i18n/README.md) | 57/57 |
| [scripts/markdown](../../../packages/legacy/scripts/markdown/README.md) | 46/46 |
| [scripts/migration](../../scripts/README.md) | 45/45 |
| [scripts/shared](../../../packages/legacy/scripts/README.md#modules) | 42/42 |
| [scripts/skills](../../../packages/legacy/scripts/skills/README.md) | 42/42 |

## 边界

本次保持依赖及其版本、命令名称、预算范围不变。新增 README 为 seed 原创说明，不是上游迁入文件；原文快照与 M15 整理证据保持不变。结果只证明本地检查及隔离流程，不代表远端 CI、其他平台或翻译语义的自动验证。
