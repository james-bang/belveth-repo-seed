---
description: "Install legacy documentation checks and manually adopt the rules and templates your project needs."
---

# @belveth/legacy

English | [中文](README.zh.md)

## Summary

Install `bv-legacy` to check Markdown, bilingual pairs and Agent Notes without copying tool source into your project. Manually adopt selected rules, Skills, templates and configuration from `materials/`. Installation does not adopt modules, change project files or register Git drivers. The separate BelVeth CLI provides `bv seed` and `bv lint`; it does not require this package.

## Table of Contents

- [Install](#install)
- [Adopt modules](#adopt-modules)
- [Configure checks](#configure-checks)
- [Git and writes](#git-and-writes)
- [Maintain and upgrade](#maintain-and-upgrade)
- [Development](#development)
- [Dev Note](#dev-note)

<a id="install"></a>

## Install

Use Node.js `^22.19.0 || >=24.0.0`. Git-dependent workflows use a SHA-1 Git repository. Install the locally built tarball in the target project; npm publication is outside this delivery:

```sh
npm install --save-dev /absolute/path/belveth-legacy-0.1.0.tgz
npx bv-legacy --help
npx bv-legacy verify-md-links
```

The last command requires manual configuration below. Tools and their runtime dependencies stay in the installed package. No TypeScript setup or source build is required in the host. Business code may use another language.

<a id="adopt-modules"></a>

## Adopt modules

The [module inventory](modules.json) distinguishes package source ownership (`files`), required checks (`checks`) and host material paths (`materials`). Start with `foundation`, then select Reference, Guide, Testing, Postmortem, Notes or i18n. Copy each selected material path from `node_modules/@belveth/legacy/materials/` to the same relative host path. Preserve required module dependencies. Available Skills do not adopt modules or execute themselves.

Inspect existing files before copying. Merge host README, AGENTS, configuration and command bindings; preserve business identity, commands, tests, decisions and edited content. Do not overwrite existing files indiscriminately. New projects copy LICENSE and NOTICE; existing projects retain their license and incorporate complete legacy attribution and license text. Seed decision records, frozen history and migration evidence are not host materials.

Declare selected rules in the host AGENTS and link actual architecture, contributor instructions, business checks and decision owners. Fill templates from verified facts and run every documented operation; templates do not establish facts. For example, a monolingual Guide adopts the public foundation and Guide rules without i18n. English-only Notes need Notes and foundation; bilingual Notes additionally need i18n and explicit active scope. Supplied reference translations do not impose translation duties on host content. The extended translation Skill remains explicit-invocation only.

Only initialize an empty archive manifest when the host has none. Preserve existing records and seals byte for byte. Existing ADR/RFC history stays with its owner; do not manufacture alternatives or convert history to fill a template.

<a id="configure-checks"></a>

## Configure checks

Commands default to the current working directory. Use an explicit project when invoking elsewhere:

```sh
npx bv-legacy --project /absolute/path/to/project verify-md-links
```

Relative document arguments and configuration paths belong to that project, never the installation directory. Keep host configuration at `.belveth/legacy/markdown-scope.manifest.json`, `.belveth/legacy/doc-budgets.manifest.json` and, when selected, `.belveth/legacy/translation-pairing.manifest.json`. Missing required configuration fails; tools do not substitute package examples. Paths and globs inside these manifests remain relative to the host root. Legacy reads only `.belveth/legacy/`; old `scripts/` configuration is not supported, and CLI configuration is independent. Installed tool guides use `<host>/` to identify host-owned files; keep tools and their examples in the package, without creating a host `scripts/` directory.

Configure Markdown include/ignore patterns for adopted material and host documents; links and paragraphs share that scope. Budgets select only declared pages. i18n include/ignore/excluded semantics follow its copied rules: ignored history may retain pairs; excluded no-pair exceptions forbid companions. Keep frozen Notes outside active scanning while retaining inbound-link and archive checks. Do not shrink scope to hide a broken adopted document.

Bind the selected checks to host scripts and compose their aggregate without overwriting business `test` or `lint`. A foundation-only example is:

```json
{
  "scripts": {
    "verify-md-links": "bv-legacy verify-md-links",
    "verify-md-wrap": "bv-legacy verify-md-wrap",
    "verify-doc-budgets": "bv-legacy verify-doc-budgets",
    "verify-skill-invocation-metadata": "bv-legacy verify-skill-invocation-metadata",
    "test:docs": "npm run verify-md-links && npm run verify-md-wrap && npm run verify-doc-budgets && npm run verify-skill-invocation-metadata"
  }
}
```

Add selected module checks from the inventory. Keep source-provenance, package ownership and seed acceptance checks out of the host aggregate. Verify each added directory with a deliberate broken link, restore it and run documentation and business checks separately. Passing structural checks does not prove translation fidelity or factual truth.

<a id="git-and-writes"></a>

## Git and writes

For Git-dependent commands, the project must be the Git worktree root; normal worktrees are supported. Preserve the pairing workflow's Git objects and reachable confirmed history. Commands retain existing tool arguments, exit codes and explicit write modes. Checks remain read-only; confirmation, archive sealing and conflict resolution write only host state. The installed package is not modified.

```sh
npx bv-legacy verify-translation-pairing --write README.md
npx bv-legacy verify-translation-pairing README.md
npx bv-legacy gen-translation-brief README.md
```

Confirm only reviewed pairs, commit both language files and their sidecar, and create a brief only after a subsequent unconfirmed edit. Restore missing historical objects from a repository that owns them; current text cannot replace old evidence. Notes CI must supply a trusted pre-change `DSH_ARCHIVE_BASE_REF`.

Follow the installed [i18n merge procedure](materials/scripts/i18n/merge-setup.md) ([中文](materials/scripts/i18n/merge-setup.zh.md)) to inspect and preserve existing attributes and registrations. Explicitly register `sh node_modules/@belveth/legacy/scripts/i18n/merge-translation-pairing-driver.sh %O %A %B %P` as the driver. Its fallback leaves an ordinary unresolved conflict if Node cannot execute the installed tools. Restore dependencies and use `bv-legacy merge-translation-pairing --resolve`, or abort the merge. Installation does not change Git config, hooks or `.gitattributes`.

<a id="maintain-and-upgrade"></a>

## Maintain and upgrade

Update the package dependency to upgrade tools. Review and merge copied materials separately; no automatic material updater is provided. A project using copied legacy source may switch its scripts to `bv-legacy`, then remove replaced tool source after checking callers, while preserving host configuration and content. Existing adopters are not changed automatically.

Capability retirement does not authorize deleting records, seals, attribution or retained content. Follow copied lifecycle rules and preserve remaining consumers. Source paths are not stable executable interfaces; package commands are the supported entry points.

<a id="development"></a>

## Development

In the source workspace, use pnpm `11.7.0`, install locked dependencies, then run `pnpm --filter @belveth/legacy build`, `pnpm --filter @belveth/legacy lint` and `pnpm --filter @belveth/legacy test`. Build creates executables and material copies with package-relative tool links; authored rules have one source. `pnpm --filter @belveth/legacy pack --pack-destination /tmp/legacy-package` creates the tarball. Package tests do not replace independent installation and adoption acceptance.

Legacy retains its MIT license and upstream attribution in [LICENSE](LICENSE) and [NOTICE](NOTICE). The CLI's separate license does not replace them.

Legacy derives from deepseek-harness (DSH); [NOTICE](NOTICE) records the adopted commits and attribution. The import is complete. Subsequent changes are maintained through this repository’s Git history, decisions and tests, without refreshing DSH patches or target hashes. A deliberate future import records its own source and version.

<a id="dev-note"></a>

## Dev Note

None.
