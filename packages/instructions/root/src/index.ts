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

const SYNCED_SHA = 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc';

const AGENTS_DISCOVERY_EXCLUDES = [
  '**/node_modules/**',
  '**/.git/**',
  '**/dist/**',
  '**/build/**',
  '**/target/**',
  '**/.venv/**',
  '**/__pycache__/**',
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

function renderRootSlot(ctx: RenderContext): string {
  const { profile, enabledPackages } = ctx;
  const cmds = profile.host.commands;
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
    '### Workflow skills & rules',
  ];

  if (enabledPackages.has('engineering/guidelines')) {
    lines.push(
      '- Engineering guidelines & local rules: [.agents/local/guidelines.md](.agents/local/guidelines.md) · Error handling: [seed-error-handling](.agents/skills/seed-error-handling/SKILL.md)',
    );
  }
  if (enabledPackages.has('engineering/review')) {
    lines.push(
      '- Code review & simplification: [seed-code-review](.agents/skills/seed-code-review/SKILL.md) · [seed-find-simplifications](.agents/skills/seed-find-simplifications/SKILL.md) · [seed-speed-up-perf](.agents/skills/seed-speed-up-perf/SKILL.md) · Host rules: [.agents/local/review-rules.md](.agents/local/review-rules.md)',
    );
  }
  if (enabledPackages.has('verification/gates')) {
    lines.push(
      '- Verification & change scope: [seed-pre-push-checks](.agents/skills/seed-pre-push-checks/SKILL.md) · [seed-ci-test-reliability](.agents/skills/seed-ci-test-reliability/SKILL.md) · Host matrix: [.agents/local/verify-matrix.md](.agents/local/verify-matrix.md)',
    );
  }
  if (enabledPackages.has('docs/conventions')) {
    const publicCheck = profile.options.public_content
      ? ' · [seed-public-content-check](.agents/skills/seed-public-content-check/SKILL.md)'
      : '';
    lines.push(
      `- Documentation & prose: [seed-doc-writing](.agents/skills/seed-doc-writing/SKILL.md) · [seed-prose-standard](.agents/skills/seed-prose-standard/SKILL.md) · [seed-trim-cot-leakage](.agents/skills/seed-trim-cot-leakage/SKILL.md)${publicCheck}`,
    );
  }
  if (enabledPackages.has('memory/notes')) {
    if (profile.options.notes_mode === 'existing-adr' && profile.host.existing_homes.decisions) {
      lines.push(
        `- Architecture & decisions: read active records in [${profile.host.existing_homes.decisions}](${profile.host.existing_homes.decisions}) before non-trivial changes.`,
      );
    } else {
      lines.push(
        '- Architecture & decisions: search [.agents/notes/](.agents/notes/README.md) before non-trivial changes · Archiving: [seed-archive-agent-notes](.agents/skills/seed-archive-agent-notes/SKILL.md)',
      );
    }
  }
  if (enabledPackages.has('memory/postmortem')) {
    if (profile.host.existing_homes.postmortem) {
      lines.push(
        `- Postmortems: record root cause & regression guards in [${profile.host.existing_homes.postmortem}](${profile.host.existing_homes.postmortem})`,
      );
    } else {
      lines.push('- Postmortems: record root cause & regression guards in [docs/postmortem](docs/postmortem/README.md)');
    }
  }
  if (enabledPackages.has('monorepo/workspace')) {
    lines.push('- Monorepo workspace rules: [.agents/local/workspace-rules.md](.agents/local/workspace-rules.md)');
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
      '- Release & upgrade guides: [seed-create-upgrade-guide](.agents/skills/seed-create-upgrade-guide/SKILL.md) · Checklist: [.agents/local/release-checklist.md](.agents/local/release-checklist.md)',
    );
  }
  if (enabledPackages.has('docs/i18n')) {
    lines.push('- Bilingual docs: [seed-translate-docs](.agents/skills/seed-translate-docs/SKILL.md)');
  }
  if (enabledPackages.has('engineering/agent-tools')) {
    lines.push('- Agent tool & prompt design: [seed-agent-experience](.agents/skills/seed-agent-experience/SKILL.md)');
  }
  if (enabledPackages.has('engineering/persistence')) {
    lines.push('- Persistence schema evolution: [.agents/local/persistence-rules.md](.agents/local/persistence-rules.md)');
  }
  if (enabledPackages.has('verification/snapshots')) {
    lines.push('- Snapshot replay rules: [.agents/local/snapshots-rules.md](.agents/local/snapshots-rules.md)');
  }
  if (enabledPackages.has('verification/benchmarks')) {
    lines.push('- Performance benchmarks: [.agents/local/benchmarks-rules.md](.agents/local/benchmarks-rules.md)');
  }
  if (enabledPackages.has('docs/site')) {
    lines.push('- Docs website & catalogs: [.agents/local/docs-site-rules.md](.agents/local/docs-site-rules.md)');
  }
  if (enabledPackages.has('release/vendor')) {
    lines.push('- Vendored sources: [.agents/local/vendor-rules.md](.agents/local/vendor-rules.md)');
  }

  lines.push(
    '',
    'Run `repo-seed gates --mode fast` (or `repo-seed lint`) to verify documentation links, budgets, note rules, and host checks; run `repo-seed doctor` to check unconfigured slots.',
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
