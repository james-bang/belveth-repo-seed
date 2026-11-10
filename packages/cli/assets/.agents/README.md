---
description: "Find the adopted methods, decision records and check settings for this project."
---

# Project collaboration

English | [中文](README.zh.md)

## Summary

Read the project's root AGENTS.md for the rules, methods and check commands selected for your task. This directory holds adopted Skills, decision records when selected, and check settings in config/config.yml. Keep project explanations and knowledge in their declared content directories.

## Contents

- [Choose a task](#choose-a-task)
- [Configure and adopt](#configure-and-adopt)

## Choose a task

| Task | Where to start |
|---|---|
| Change code | The project's development instructions and affected source |
| Maintain documentation | The format owner and shared method linked from root AGENTS.md |
| Make a durable decision | The project's selected decision owner; use .agents/notes only when adopted |
| Maintain a Wiki | The knowledge overview and content contract linked from root AGENTS.md |
| Adjust checks | Selected capabilities in config/config.yml and the CLI configuration contract |

Read only the methods needed for the task. A directory or installed Skill does not activate capabilities or make an Agent read instructions. Run the project-bound checks and review content accuracy separately.

## Configure and adopt

The CLI reads config/config.yml; documentation scope and budgets belong in config/docs, and bilingual scope belongs in config/i18n when selected. Paths inside configuration remain relative to the project root. Wiki-local .belveth contracts and templates stay with the content they describe. These are CLI settings, not a universal Agent configuration format.

Follow the CLI adoption guide to connect selected methods and checks to root AGENTS.md while preserving existing project instructions. Seed creates missing files and preserves existing ones; it does not merge root instructions, generate project knowledge or activate every delivered method. Review copied resources before adopting updates. Retain existing decisions, confirmations and frozen history under their lifecycle rules when changing capabilities.

## Dev Note

None.
