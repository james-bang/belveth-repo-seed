---
description: "发现 Claude Code 与 Codex 元数据中的仅手动调用设置不一致。"
---

# Skill 元数据检查

[English](README.md) | 中文

## 摘要

发现 Claude Code 与 Codex 元数据中的仅手动调用设置不一致。

## 目录

- [使用与边界](#usage)
- [实现与验证](#maintenance)

<a id="usage"></a>

## 使用与边界

从仓库根目录运行：

```sh
pnpm run verify-skill-invocation-metadata
```

检查器读取 .agents/skills 下具有 agents/openai.yaml 的直接 skill 目录，并与同目录 SKILL.md 的 frontmatter 比较。disable-model-invocation 与 policy.allow_implicit_invocation 必须对仅手动调用行为保持一致；仅手动调用的 skill 不能把 user-invocable 设为 false。无效元数据或策略不一致会产生诊断并返回非零状态，不改写文件。

没有 agents/openai.yaml 的 skills 不在检查范围内。通过只证明元数据一致，不能证明 skill 内容质量或 agent 环境中的实际调用支持。

<a id="maintenance"></a>

## 实现与验证

[verify-skill-invocation-metadata.ts](verify-skill-invocation-metadata.ts)使用 js-yaml 解析元数据并收集策略违规。[对应测试](verify-skill-invocation-metadata.spec.ts)通过 `pnpm run test:tools` 执行；[验收流程](../../migration/scripts/README.zh.md)还会注入仅手动调用策略不一致的情况，验证公开聚合命令。同步修正所属元数据文件后，重新检查。

<a id="dev-note"></a>

## 开发备注

无。
