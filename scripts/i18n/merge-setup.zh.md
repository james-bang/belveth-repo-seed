---
description: "显式配置本地 Git driver，在配对无法验证时保留可恢复冲突。"
---

# 启用配对合并

[English](merge-setup.md) | 中文

## 摘要

显式配置本地 Git driver，在配对无法验证时保留可恢复冲突。

## 目录

- [检查配置](#section-1)
- [显式注册](#section-2)
- [配置命令](#section-3)
- [恢复与撤销](#section-4)

<a id="section-1"></a>

## 检查配置

安装已声明 Node 依赖后从仓库根目录运行。将 `<pair>` 替换为已配置双语范围内的基准词干。检查 git config --show-origin --get-regexp "^merge\.dsh-translation-pairing\." 及 `git check-attr merge -- <pair>.i18n.yaml <pair>.md <pair>.zh.md`。Git 配置键缺失时返回 1，其他错误须检查。修改前保留现有配置与属性。worktree 场景检查 --show-scope 并明确配置归属，不覆盖其他策略。

<a id="section-2"></a>

## 显式注册

确认没有冲突策略后，添加下列属性与仓库本地配置。clone 不传递本地 Git 配置，依赖安装不会执行注册。

<a id="section-3"></a>

## 配置命令

```text
# .gitattributes
*.i18n.yaml merge=dsh-translation-pairing
```

```sh
git config --local merge.dsh-translation-pairing.name "Bilingual pairing records"
git config --local merge.dsh-translation-pairing.driver "scripts/i18n/merge-translation-pairing-driver.sh %O %A %B %P"
```

<a id="section-4"></a>

## 恢复与撤销

恢复依赖或解决正文冲突后执行 node --import tsx scripts/i18n/merge-translation-pairing.ts --resolve；它暂存安全记录，仍有其他配对冲突时返回失败。需要人工审查时解决两侧正文，再用 `node --import tsx scripts/i18n/verify-translation-pairing.ts --write <pair>` 确认该配对。运行宿主文档聚合检查并审查暂存差异。活动范围外的记录由配对驱动保留为未解决状态。git merge --abort 可取消正在进行的合并。停用时恢复保存的属性和旧配置值；原先不存在这两个键时，仅用 git config --local --unset 移除它们，不删除无关属性或配置。

## 开发备注

无。
