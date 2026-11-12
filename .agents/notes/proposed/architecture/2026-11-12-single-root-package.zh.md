# Agent Note: 单一根包

Status: proposed

[English](2026-11-12-single-root-package.md) | 中文

## Problem

单产品仓库维护两份包清单、工作区自依赖及转发命令。安装包已有明确交付白名单，目录边界却继续增加路径与文档归属维护。

## Proposal

遵循[已批准的根包设计](../../../../docs/designs/2026-11-12-single-root-package.zh.md)。将产品迁至根，保留唯一清单与类型检查项目，保留检查名并避免工作区递归，仅对共享 references/Skills 建立根别名。宿主配置、实际 Notes 与冻结历史保持实文件。根项目指令和私有材料不交付。

本方案部分细化[包决定](../../implemented/architecture/2026-09-23-legacy-package.zh.md)与[共享源决定](../../implemented/architecture/2026-11-12-shared-assets-ownership.zh.md)。其独立安装、宿主归属、共享源身份、写入限制、生命周期及恢复理由继续活动。检出布局变化没有完全替代或归档其中任何一份。

## Alternatives considered

**保留单包工作区：**没有第二个产品，却保留重复清单及路径转发。**移动代码但保留独立运行清单：**继续保留归属歧义。**将根宿主指令复制进包：**向无关宿主交付本项目数据引用。唯一根产品清单与明确发布白名单保留实际边界。

## Acceptance criteria

按 0～2 批执行独立审查及范围提交。验证根安装/构建、相关工具及文档检查、安装后的普通资源、普通 clone 恢复、未变的场景身份、原有快照 refs，以及许可位置映射后的冻结/署名字节。

## Risks

根与包 README、AGENTS、许可文件虽然同名，职责却不同。遗留子包委派会导致根 test:all 递归。移除包注册后安装政策仍须有效，忽略报告须随目录迁移保留。执行平台证据不证明真实 Agent 行为或未测平台支持。
