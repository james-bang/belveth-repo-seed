---
description: "Look up the built-in module contribution points and initialization guidance templates."
---

# Module protocol

English | [中文](module-protocol.zh.md)

## Summary

Use a module definition to contribute configuration, resources, checks and CLI commands. Each module owns its initialization guidance.

## Table of Contents

- [Module contributions](#module-contributions)

<a id="module-contributions"></a>

## Module contributions

A built-in module keeps its `module.ts` definition, code, assets and tests in its directory under `modules/`. Only `id` is required. Import the definition and add it to the registry. The registry exposes the `doc-conventions` module under the ID `docs`. Modules that only provide shared functions or materials can export those directly. [Module interface](../../modules/module.ts) · [Registry](../../cli/builtins.ts) · [Wiki example](../../modules/wiki/module.ts) · [Notes example](../../modules/notes/module.ts)

```mermaid
flowchart LR
    Host["Host checks configuration"] --> CLI["CLI selects registered modules"]
    Module["Module definitions"] --> CLI
    CLI --> Init["init delivers resources and guidance"]
    CLI --> Diff["resources diff compares static copies"]
    CLI --> Lint["lint runs applicable checks"]
```

| Contribution | Consumer and boundary |
|---|---|
| `id`, `config` | Supply the selection name, configuration fields, defaults and host path validation |
| `assets`, `materials` | Project host files or map package-owned rule trees to host destinations. Configured Wiki paths can extend the initial Docs scope |
| `bootstrap`, `entry` | Prepare host state at adoption and supply root instructions or a next task. Without an entry, init preserves the root file state |
| `checks`, `commands` | Supply scoped checks and dedicated CLI actions. The CLI binds optional calls between modules |

A module that contributes an `entry` keeps its root instructions and init task in `assets/init.md` within its own directory. The top-level `markdown` fence supplies the instructions and the top-level `text` fence supplies the task. The module supplies values for `{{name}}` placeholders. Use `{{name|default}}` when the template supplies a fallback value. Init renders the common template, lists selected modules in registry order under Enabled modules, and marks each section with its module ID. Init compares the complete generated entry when planning integration. [Common init template](../../modules/adoption/assets/init/common.md) · [Template ownership decision](../../.agents/notes/implemented/architecture/2026-12-08-init-guidance-templates.md)

The package ships runtime code with its assets. Hosts own the adopted copies. Wiki authoring references go to `.agents/references/wiki/`. The configured `content.dir` contains the overview, log and authored knowledge. [Host setup](../../README.md) · [Module acceptance](../../tests/acceptance/modules.mjs)

## Dev Note

None.
