import { existsSync, globSync, lstatSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import {
  CONFIG_PATH,
  formatCommandSlot,
  type CheckContext,
  type CheckDiagnostic,
  type RenderContext,
  type SeedArtifact,
  type SeedCheckResult,
  type SeedPackage,
} from '../../../core/adoption/src/index.ts';
import { countBudgetUnits } from '../../../util/markdown/src/index.ts';

const SYNCED_SHA = 'c66d0951286d8351e85186dc50d660ae2703ba4c';

const AGENTS_DISCOVERY_EXCLUDES = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  '**/target/**',
  '**/.venv/**',
  '**/__pycache__/**',
  'externals/**',
  'vendor/**',
  'snapshots/*/**',
] as const;

export function discoverMaintainedAgentsDocs(repoRoot: string): string[] {
  const found = new Set<string>();
  const matches = globSync(['AGENTS.md', '**/AGENTS.md', '.agents/**/AGENTS.md', '.github/**/AGENTS.md'], {
    cwd: repoRoot,
    exclude: [...AGENTS_DISCOVERY_EXCLUDES],
  });
  for (const match of matches) {
    const normalized = match.split(sep).join('/');
    if (normalized.startsWith('snapshots/') && normalized !== 'snapshots/AGENTS.md') continue;
    const stat = lstatSync(resolve(repoRoot, normalized), { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    found.add(normalized);
  }
  return [...found].sort();
}

export function checkDocBudgets(ctx: CheckContext): SeedCheckResult {
  const diagnostics: CheckDiagnostic[] = [];
  const budgetedPaths = new Set<string>();
  let filesChecked = 0;

  for (const rule of ctx.profile.checks.budgets) {
    budgetedPaths.add(rule.path);
    const full = resolve(ctx.repoRoot, rule.path);
    if (!existsSync(full)) {
      diagnostics.push({
        file: rule.path,
        line: 1,
        column: 1,
        code: 'doc-budgets/missing-file',
        message: `Budgeted document does not exist: ${rule.path}`,
      });
      continue;
    }
    const content = readFileSync(full, 'utf8');
    const count = countBudgetUnits(content, rule.unit);
    filesChecked += 1;
    if (count > rule.ceiling) {
      diagnostics.push({
        file: rule.path,
        line: 1,
        column: 1,
        code: 'doc-budgets/over-ceiling',
        message: `${rule.path} uses ${String(count)} ${rule.unit}, exceeding ceiling ${String(rule.ceiling)} (target ${String(rule.target)})`,
      });
    }
  }

  for (const agentsDoc of discoverMaintainedAgentsDocs(ctx.repoRoot)) {
    if (!budgetedPaths.has(agentsDoc)) {
      diagnostics.push({
        file: agentsDoc,
        line: 1,
        column: 1,
        code: 'doc-budgets/unbudgeted-agents-md',
        message: `Maintained AGENTS.md is missing a budget entry in ${CONFIG_PATH}`,
      });
    }
  }

  return {
    checkId: 'doc-budgets',
    status: diagnostics.length === 0 ? 'passed' : 'findings',
    filesChecked,
    diagnostics,
  };
}

function linkIfPresent(repoRoot: string, relPath: string | undefined, label?: string): string | undefined {
  if (!relPath) return undefined;
  const normalized = relPath.replace(/\/+$/, '');
  const full = resolve(repoRoot, normalized);
  if (!existsSync(full)) return undefined;
  const readmeCandidate = `${normalized}/README.md`;
  const target = existsSync(resolve(repoRoot, readmeCandidate)) ? readmeCandidate : normalized;
  return `[${label ?? normalized}](${target})`;
}

function renderRootSlot(ctx: RenderContext): string {
  const { repoRoot, profile, enabledPackages } = ctx;
  const cmds = profile.host.commands;
  const homes = profile.host.existing_homes;
  const lines: string[] = [
    '## Repository Harness (managed by Repo Seed)',
    '',
    `Stack: \`${profile.host.stack.join(', ')}\` · Topology: \`${profile.host.topology}\` · Default branch: \`${profile.host.default_branch}\``,
    '',
    '### Host commands',
    `- Install: ${formatCommandSlot(cmds.install, 'install')}`,
    `- Lint / static check: ${formatCommandSlot(cmds.lint, 'lint')}`,
    `- Unit tests: ${formatCommandSlot(cmds.test_unit, 'test_unit')}`,
    `- Real entry verification: ${formatCommandSlot(cmds.verify_entry, 'verify_entry')}`,
    '',
    '### Workflow skills & owning docs',
  ];

  if (enabledPackages.has('engineering/guidelines')) {
    const extras = [
      linkIfPresent(repoRoot, homes.guidelines),
      linkIfPresent(repoRoot, homes.defensive_patterns),
    ].filter(Boolean);
    const suffix = extras.length > 0 ? ` · Host docs: ${extras.join(' · ')}` : '';
    lines.push(
      `- Engineering guidelines & error handling: [seed-error-handling](.agents/skills/seed-error-handling/SKILL.md)${suffix}`,
    );
  }
  if (enabledPackages.has('engineering/review')) {
    lines.push(
      '- Code review & simplification: [seed-code-review](.agents/skills/seed-code-review/SKILL.md) · [seed-find-simplifications](.agents/skills/seed-find-simplifications/SKILL.md) · [seed-speed-up-perf](.agents/skills/seed-speed-up-perf/SKILL.md)',
    );
  }
  if (enabledPackages.has('verification/gates')) {
    const testingLink = linkIfPresent(repoRoot, homes.testing);
    const suffix = testingLink ? ` · Host guide: ${testingLink}` : '';
    lines.push(
      `- Verification & change scope: [seed-pre-push-checks](.agents/skills/seed-pre-push-checks/SKILL.md) · [seed-ci-test-reliability](.agents/skills/seed-ci-test-reliability/SKILL.md)${suffix}`,
    );
  }
  if (enabledPackages.has('docs/conventions')) {
    const publicCheck = profile.options.public_content
      ? ' · [seed-public-content-check](.agents/skills/seed-public-content-check/SKILL.md)'
      : '';
    const guideLink = linkIfPresent(repoRoot, homes.docs_guide);
    const suffix = guideLink ? ` · Host guide: ${guideLink}` : '';
    lines.push(
      `- Documentation & prose: [seed-doc-writing](.agents/skills/seed-doc-writing/SKILL.md) · [seed-prose-standard](.agents/skills/seed-prose-standard/SKILL.md) · [seed-trim-cot-leakage](.agents/skills/seed-trim-cot-leakage/SKILL.md)${publicCheck}${suffix}`,
    );
  }
  if (enabledPackages.has('memory/notes')) {
    if (profile.options.notes_mode === 'existing-adr' && homes.decisions) {
      lines.push(
        `- Architecture & decisions: read active records in [${homes.decisions}](${homes.decisions}) before non-trivial changes.`,
      );
    } else {
      lines.push(
        '- Architecture & decisions: search [.agents/notes/](.agents/notes/README.md) before non-trivial changes · Archiving: [seed-archive-agent-notes](.agents/skills/seed-archive-agent-notes/SKILL.md)',
      );
    }
  }
  if (enabledPackages.has('memory/postmortem')) {
    if (homes.postmortem) {
      lines.push(
        `- Postmortems: record root cause & regression guards in [${homes.postmortem}](${homes.postmortem})`,
      );
    } else {
      lines.push('- Postmortems: record root cause & regression guards in [docs/postmortem](docs/postmortem/README.md)');
    }
  }
  if (enabledPackages.has('monorepo/workspace')) {
    const wsLink = linkIfPresent(repoRoot, homes.workspace);
    lines.push(
      wsLink
        ? `- Monorepo workspace: ${wsLink} (two-level \`packages/<group>/<pkg>/\` layout)`
        : '- Monorepo workspace: keep `packages/<group>/<pkg>/` two-level layout indexed in `packages/README.md`',
    );
  }
  if (enabledPackages.has('ui/client-ux')) {
    lines.push(
      '- Client UI/UX: [seed-client-ui-ux](.agents/skills/seed-client-ui-ux/SKILL.md) · [seed-responsive-ui](.agents/skills/seed-responsive-ui/SKILL.md) · [seed-record-browser-gif](.agents/skills/seed-record-browser-gif/SKILL.md)',
    );
  }
  if (enabledPackages.has('collaboration/github')) {
    lines.push(
      '- GitHub PRs: [seed-pr-description](.agents/skills/seed-pr-description/SKILL.md) · [seed-merging-stacked-prs](.agents/skills/seed-merging-stacked-prs/SKILL.md)',
    );
  }
  if (enabledPackages.has('release/packaging')) {
    lines.push(
      '- Release & upgrade guides: [seed-create-upgrade-guide](.agents/skills/seed-create-upgrade-guide/SKILL.md) (records under `docs/upgrade-guide/`)',
    );
  }
  if (enabledPackages.has('docs/i18n')) {
    lines.push('- Bilingual docs: [seed-translate-docs](.agents/skills/seed-translate-docs/SKILL.md)');
  }
  if (enabledPackages.has('engineering/agent-tools')) {
    lines.push('- Agent tool & prompt design: [seed-agent-experience](.agents/skills/seed-agent-experience/SKILL.md)');
  }
  if (enabledPackages.has('engineering/persistence')) {
    lines.push('- Persistence schema evolution: record transitions under `docs/persistence-changes/` (templates in `seed-doc-writing/templates/`)');
  }
  if (enabledPackages.has('verification/snapshots')) {
    lines.push('- Snapshot replay: keep replay/update rules in `snapshots/README.md` (or `snapshots/AGENTS.md`)');
  }
  if (enabledPackages.has('verification/benchmarks')) {
    lines.push('- Performance benchmarks: keep methodology and baselines in `benchmarks/README.md` (or `benchmarks/AGENTS.md`)');
  }
  if (enabledPackages.has('docs/site')) {
    lines.push('- Docs website & diagrams: validate Mermaid blocks via `repo-seed lint --check mermaid`');
  }
  if (enabledPackages.has('release/vendor')) {
    lines.push('- Vendored sources: track upstream versions in `vendor/README.md` and root `NOTICE` / `THIRD_PARTY_NOTICES.md`');
  }

  lines.push(
    '',
    'Keep host-specific standing rules in root `AGENTS.md` (outside this slot) or split them into `docs/` (`docs/AGENTS.md`, `docs/testing.md`, `docs/core-guidelines/`, `docs/defensive-patterns/`). Run `repo-seed gates --mode fast` (or `repo-seed lint`) to verify.',
  );

  return lines.join('\n');
}

export const instructionsRootPackage: SeedPackage = {
  id: 'instructions/root',
  title: 'Root agent instructions & doc budgets',
  summary: 'Root AGENTS.md slotted entry, client symlinks, and CJK/English doc-budgets check.',
  default: true,
  upstreamSyncedSha: SYNCED_SHA,
  render(ctx): readonly SeedArtifact[] {
    return [
      {
        zone: 'slotted',
        path: 'AGENTS.md',
        markerId: 'entry',
        createHeader: '# AGENTS.md\n\nProject instructions for developers and coding agents.\n\n',
        content: renderRootSlot(ctx),
      },
    ];
  },
  checks: [{ id: 'doc-budgets', run: checkDocBudgets }],
};
