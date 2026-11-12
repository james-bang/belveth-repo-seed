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
- [缩小合并范围](#section-5)
- [撤销注册与恢复](#section-6)

<a id="section-1"></a>

## 检查配置

安装已声明 Node 依赖后从仓库根目录运行。将 `<pair>` 替换为已配置双语范围内的基准词干。检查 git config --show-origin --get-regexp "^merge\.dsh-translation-pairing\." 及 `git check-attr merge -- <pair>.i18n.yaml <pair>.md <pair>.zh.md`。Git 配置键缺失时返回 1，其他错误须检查。修改前保留现有配置与属性。worktree 场景检查 --show-scope 并明确配置归属，不覆盖其他策略。

<a id="section-2"></a>

## 显式注册

确认没有冲突策略后，添加下列仓库本地配置。只有全部匹配 sidecar 都在活动范围内时才使用宽泛属性，否则[收窄匹配模式](#section-5)。clone 不传递本地 Git 配置，依赖安装不会执行注册。

<a id="section-3"></a>

## 配置命令

```text
# .gitattributes
*.i18n.yaml merge=dsh-translation-pairing
```

```sh
git config --local merge.dsh-translation-pairing.name "Bilingual pairing records"
git config --local merge.dsh-translation-pairing.driver "sh node_modules/@belveth/repo-seed/src/foundation/i18n/merge-translation-pairing-driver.sh %O %A %B %P"
```

已有安装若登记了 `src/i18n/merge-translation-pairing-driver.sh`，升级后须显式用上方命令替换该 driver 值。先核对 origin、scope 与 attributes，保留其他 Git 值和属性。安装或探测新运行时不会改写既有登记。

<a id="section-4"></a>

## 恢复与撤销

恢复依赖或解决正文冲突后执行 repo-seed i18n merge --resolve；它暂存安全记录，仍有其他配对冲突时返回失败。需要人工审查时解决两侧正文，再用 `repo-seed i18n confirm <pair>` 确认该配对。运行宿主文档聚合检查并审查暂存差异。活动范围外的记录由配对驱动保留为未解决状态。按[撤销注册与恢复](#section-6)取消合并或停用 driver，同时保留无关工作及配置。

<a id="section-5"></a>

## 缩小合并范围

让属性归属与[活动双语范围](../../../assets/foundation/references/i18n/maintenance.zh.md#leave-and-rejoin)保持一致。如果宽泛的 `*.i18n.yaml` 规则由本次采用拥有，将其替换为仅选择活动 sidecar 的模式。保留其他属性与策略。例如，仅 Guide 目录仍活跃时，宿主拥有的规则为：

```text
docs/guide/**/*.i18n.yaml merge=dsh-translation-pairing
```

使用 `git check-attr merge -- <pair>.i18n.yaml` 检查新范围内外代表性路径的有效属性。属性匹配不读取配对清单，因此只改范围不能改变 Git 的 driver 选择。在每个范围实际执行合并：活动记录必须使用配对验证；非活动记录必须遵循宿主选定策略，并保留文档及最后确认的 sidecar。不得通过静默确认正文来解决非活动记录。

<a id="section-6"></a>

## 撤销注册与恢复

完整撤销前，确认保留内容与能力不再需要配对合并，解决未完成合并，并明确每个配置值的归属。检查来源和作用域，包括 worktree 共享配置。修改前准确保存受影响的属性条目及原值；修改共享配置可能影响另一个 checkout。

只恢复本次采用拥有的属性和配置键。如果配置键在采用前已有值，在原作用域恢复该值；此前不存在时只移除该键。对上面的仓库本地注册，命令为：

```sh
git config --local --unset merge.dsh-translation-pairing.name
git config --local --unset merge.dsh-translation-pairing.driver
```

仅对存在的键执行 unset；缺失的键无需移除。从未注册 driver 的宿主没有注册需要撤销。保留无关 driver、属性、hooks 及配置键；不要删除整个 `.gitattributes` 文件或 merge 配置段。恢复后检查有效属性及配置，再实际演练宿主最终合并策略，然后移除无用配对工具和调用入口。

撤销因配置冲突或未解决合并而中断时，保留诊断，只恢复本次变更的文件、条目及配置值，并验证原配对策略。`git merge --abort` 可取消进行中的合并；检查恢复结果并保留无关工作区改动。不要整体 reset 仓库。撤销及恢复期间始终保留 Git 历史和 snapshot refs；它们存储已确认正文，不是可丢弃缓存。

## 开发备注

无。
