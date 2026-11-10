# Agent Note: Notes 生命周期与归档基线

Status: implemented

[English](2026-09-15-notes-lifecycle.md) | 中文

## 问题

[Notes/i18n 解耦决定](2026-09-22-notes-i18n-decoupling.zh.md)局部替代本记录中强制双语 Notes 与保留 i18n 的要求。这些条款描述原组合；当前语言形式和退出规则由该决定维护。下文独立的生命周期、历史、归属及采用理由继续有效。

seed 需要持久保存决定理由，并在退出活动维护时防止历史被悄悄改写。单独一份归档哈希文件无法发现归档正文与哈希文件同时被修改。

## 决定

Notes 保留原版生命周期、六类主题与双语三件套。[项目入口](../../../../AGENTS.md)启用非琐碎改动记录要求并指定新决定归属；[Notes 规则](../../../../packages/cli/assets/.agents/notes/README.zh.md#when-to-write-one)定义停止新增后保留既有维护及归档保护。专项检查纳入 test:docs。本地归档检查对照 HEAD；CI 通过 DSH_ARCHIVE_BASE_REF 传入 pull request 基线或推送前提交。事件基线缺失或不可读取时失败，不退回待检查提交。

空归档类别可以不存在，因为 Git 不保存空目录。已有文件仍完整校验类别、三件套、元数据和封存。来源历史保留在迁移快照中；活动记录描述 seed 自身。完整迁移设计留在 migration/designs，按需链接长期决定。

## 曾考虑的替代方案

**单独必跑 test:notes：**它会增加日常必跑入口并提高遗漏检查的可能，因此不采用。Notes 专项命令仍可用于定位问题。

**要求全部空分类目录存在：**新 Git 克隆只能通过占位文件或虚构记录保留它们，因此不采用。允许空类别缺省仍能验证全部实际归档内容。

## 后果

聚合检查覆盖更多文件。启用 Notes 新增时，有意义的改动需要维护双语理由；停止新增将新决定交给宿主归属，既有三件套义务继续生效。归档保护依赖可信的变更前基线；本地 HEAD 无法独立发现已经提交到 HEAD 的篡改。冻结出站链接作为历史证据，不参与普通维护。

## 验证

[Notes 验收流程](../../../../packages/cli/tests/adoption/notes-acceptance.ts)验证独立克隆、状态变化、仅追加封存、非法基线和已提交的正文加清单篡改。[迁移报告](../../../../migration/README.zh.md?ref=511e68abda0a203c1a57ac2e425d5220eb2a220f&path=migration%2Frecords%2Fnotes%2Fnotes-acceptance.md#archive "git show 511e68abda0a203c1a57ac2e425d5220eb2a220f:migration/records/notes/notes-acceptance.md")记录实际结果与平台边界。[已验收设计](../../../../migration/designs/completed/2026_09_15-02-第二批Notes迁移内容与验收设计.md)维护完整迁移范围。
