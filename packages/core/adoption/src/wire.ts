import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { isMap, isSeq, parse as parseYaml, parseDocument, stringify as stringifyYaml } from 'yaml';
import { assertInsideRepo, sha256 } from './planner.ts';
import type { HostProfile } from './schema.ts';
import type { CiStepContribution, HookContribution, HookStage, SeedPackage } from './types.ts';

export type HookProviderOption = 'auto' | 'lefthook' | 'pre-commit' | 'none';
export type ResolvedHookProvider = 'lefthook' | 'pre-commit' | 'none';
export type CiProviderOption = 'github' | 'none';

export type WireFileOp =
  | { readonly action: 'create'; readonly path: string; readonly content: string; readonly reason: string }
  | { readonly action: 'update'; readonly path: string; readonly content: string; readonly reason: string }
  | { readonly action: 'preserve'; readonly path: string; readonly reason: string }
  | { readonly action: 'conflict'; readonly path: string; readonly reason: string };

export interface WirePlan {
  readonly hookProvider: ResolvedHookProvider;
  readonly ciProvider: CiProviderOption;
  readonly operations: readonly WireFileOp[];
  readonly hasConflicts: boolean;
}

export interface PlanWiringInput {
  readonly repoRoot: string;
  readonly profile: HostProfile;
  readonly packages: readonly SeedPackage[];
  readonly seedVersion: string;
  readonly hooks?: HookProviderOption;
  readonly ci?: CiProviderOption;
  readonly force?: boolean;
}

const MANAGED_HEADER = '# Managed by BelVeth Repo Seed — run "repo-seed wire" to refresh';
const SHA_PREFIX = '# repo-seed:wire-sha256:';
const LEFTHOOK_EXTEND_PATH = '.agents/lefthook.repo-seed.yml';
const GITHUB_WORKFLOW_PATH = '.github/workflows/repo-seed.yml';

function wrapManagedYaml(body: string): string {
  const normalized = `${body.trimEnd()}\n`;
  const digest = sha256(normalized);
  return `${MANAGED_HEADER}\n${SHA_PREFIX}${digest}\n\n${normalized}`;
}

function inspectManagedYaml(
  existing: string,
): { readonly managed: false } | { readonly managed: true; readonly pristine: boolean; readonly body: string } {
  const lines = existing.split(/\r?\n/);
  if (lines[0] !== MANAGED_HEADER || !lines[1]?.startsWith(SHA_PREFIX)) {
    return { managed: false };
  }
  const recorded = lines[1].slice(SHA_PREFIX.length).trim();
  const bodyStartIdx = lines[2] === '' ? 3 : 2;
  const body = `${lines.slice(bodyStartIdx).join('\n').trimEnd()}\n`;
  return {
    managed: true,
    pristine: sha256(body) === recorded,
    body,
  };
}

function assertValidYaml(content: string, path: string): void {
  try {
    parseYaml(content);
  } catch (error) {
    throw new Error(`Generated invalid YAML for ${path}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export function resolveHookProvider(
  repoRoot: string,
  profile: HostProfile,
  requested: HookProviderOption = 'auto',
): ResolvedHookProvider {
  if (requested !== 'auto') return requested;
  if (profile.host.existing_homes.hooks === 'lefthook' || existsSync(resolve(repoRoot, 'lefthook.yml'))) {
    return 'lefthook';
  }
  if (profile.host.existing_homes.hooks === 'pre-commit' || existsSync(resolve(repoRoot, '.pre-commit-config.yaml'))) {
    return 'pre-commit';
  }
  if (profile.host.stack.length === 1 && profile.host.stack[0] === 'python') {
    return 'pre-commit';
  }
  return 'lefthook';
}

function collectContributions(
  profile: HostProfile,
  packages: readonly SeedPackage[],
): { readonly hooks: HookContribution[]; readonly ciSteps: CiStepContribution[] } {
  const enabled = new Set(profile.packages);
  const active = packages.filter((p) => enabled.has(p.id));
  const hooks: HookContribution[] = [];
  const seenHooks = new Set<string>();
  const ciSteps: CiStepContribution[] = [];
  const seenCi = new Set<string>();

  for (const pkg of active) {
    for (const hook of pkg.hooks ?? []) {
      if (
        pkg.id === 'memory/notes' &&
        profile.options.notes_mode === 'existing-adr' &&
        hook.id.startsWith('archived-agent-notes-')
      ) {
        continue;
      }
      if (seenHooks.has(hook.id)) continue;
      seenHooks.add(hook.id);
      hooks.push(hook);
    }
    for (const step of pkg.ciSteps ?? []) {
      if (seenCi.has(step.id)) continue;
      seenCi.add(step.id);
      ciSteps.push(step);
    }
  }

  return { hooks, ciSteps };
}

function renderLefthookBody(hooks: readonly HookContribution[]): string {
  const stages: HookStage[] = ['pre-commit', 'pre-merge-commit', 'pre-push'];
  const doc: Record<string, unknown> = {};
  for (const stage of stages) {
    const stageHooks = hooks.filter((h) => h.stage === stage);
    if (stageHooks.length === 0) continue;
    doc[stage] = {
      jobs: stageHooks.map((h) => ({
        name: h.name,
        ...(!h.alwaysRun && h.glob ? { glob: h.glob } : {}),
        run: h.command,
      })),
    };
  }
  return stringifyYaml(doc, { lineWidth: 120 });
}

function escapeRegexLiteral(ch: string): string {
  return /[.+^$()|[\]\\]/.test(ch) ? `\\${ch}` : ch;
}

/**
 * Convert a POSIX glob (including `**`, `*`, `?`, and `{a,b}` brace groups)
 * into a Python/pre-commit compatible regex in a single pass.
 * Basename-only globs (no `/`) match files at any directory depth.
 */
export function globToPreCommitRegex(glob: string): string {
  let out = '';
  let i = 0;
  while (i < glob.length) {
    const ch = glob[i]!;
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        if (glob[i + 2] === '/') {
          out += '(?:.*/)?';
          i += 3;
        } else {
          out += '.*';
          i += 2;
        }
      } else {
        out += '[^/]*';
        i += 1;
      }
      continue;
    }
    if (ch === '?') {
      out += '[^/]';
      i += 1;
      continue;
    }
    if (ch === '{') {
      const close = glob.indexOf('}', i + 1);
      if (close !== -1) {
        const inner = glob.slice(i + 1, close);
        const parts = inner.split(',').map((part) => [...part].map(escapeRegexLiteral).join(''));
        out += `(?:${parts.join('|')})`;
        i = close + 1;
        continue;
      }
    }
    out += escapeRegexLiteral(ch);
    i += 1;
  }

  return glob.includes('/') ? `^${out}$` : `(?:^|/)${out}$`;
}

function mapHookToPreCommitEntry(hook: HookContribution): Record<string, unknown> {
  const stageMap: Record<HookStage, string> = {
    'pre-commit': 'pre-commit',
    'pre-merge-commit': 'pre-merge-commit',
    'pre-push': 'pre-push',
  };
  return {
    id: `repo-seed-${hook.id}`,
    name: hook.name,
    entry: hook.command,
    language: 'system',
    pass_filenames: false,
    stages: [stageMap[hook.stage]],
    ...(hook.alwaysRun ? { always_run: true } : hook.glob ? { files: globToPreCommitRegex(hook.glob) } : {}),
  };
}

function renderPreCommitBody(hooks: readonly HookContribution[]): string {
  const doc = {
    repos: [
      {
        repo: 'local',
        hooks: hooks.map(mapHookToPreCommitEntry),
      },
    ],
  };
  return stringifyYaml(doc, { lineWidth: 120 });
}

function renderGithubWorkflowBody(
  profile: HostProfile,
  ciSteps: readonly CiStepContribution[],
  seedVersion: string,
): string {
  const defaultBranch = profile.host.default_branch;
  const steps: Array<Record<string, unknown>> = [
    {
      uses: 'actions/checkout@v4',
      with: { 'fetch-depth': 0 },
    },
    {
      uses: 'actions/setup-node@v4',
      with: { 'node-version': '24' },
    },
  ];

  if (
    profile.host.commands.install.status === 'configured' &&
    profile.host.commands.install.cmd.startsWith('pnpm')
  ) {
    steps.push({ uses: 'pnpm/action-setup@v4' });
  }
  if (profile.host.stack.includes('python')) {
    steps.push({ uses: 'actions/setup-python@v5', with: { 'python-version': '3.12' } });
  }
  if (profile.host.stack.includes('go')) {
    steps.push({ uses: 'actions/setup-go@v5', with: { 'go-version-file': 'go.mod' } });
  }
  if (profile.host.stack.includes('rust')) {
    steps.push({ uses: 'dtolnay/rust-toolchain@stable', with: { components: 'clippy' } });
  }

  if (profile.host.commands.install.status === 'configured') {
    steps.push({
      name: 'Install host dependencies',
      run: profile.host.commands.install.cmd,
    });
  }

  steps.push({
    name: 'Install Repo Seed CLI',
    run: `npm install --global @belveth/repo-seed@${seedVersion}`,
  });

  for (const step of ciSteps) {
    steps.push({
      name: step.name,
      env: {
        BASE_SHA: '${{ github.event.pull_request.base.sha || github.event.before || \'\' }}',
      },
      run: step.run,
    });
  }

  const workflow = {
    name: 'Repo Seed Gates',
    on: {
      pull_request: { branches: [defaultBranch] },
      push: { branches: [defaultBranch] },
    },
    jobs: {
      gates: {
        'runs-on': 'ubuntu-latest',
        steps,
      },
    },
  };

  return stringifyYaml(workflow, { lineWidth: 120 });
}

function planManagedYamlFile(
  repoRoot: string,
  relPath: string,
  body: string,
  force: boolean,
): WireFileOp {
  const full = assertInsideRepo(repoRoot, relPath);
  const rendered = wrapManagedYaml(body);
  assertValidYaml(rendered, relPath);

  if (!existsSync(full)) {
    return { action: 'create', path: relPath, content: rendered, reason: 'Create managed wiring file' };
  }

  const existing = readFileSync(full, 'utf8');
  const inspected = inspectManagedYaml(existing);
  if (!inspected.managed) {
    if (force) {
      return { action: 'update', path: relPath, content: rendered, reason: 'Overwrite host file (--force)' };
    }
    return {
      action: 'conflict',
      path: relPath,
      reason: 'File already exists and is not managed by Repo Seed (pass --force to replace)',
    };
  }
  if (!inspected.pristine && !force) {
    return {
      action: 'conflict',
      path: relPath,
      reason: 'Managed wiring file was modified locally (pass --force to overwrite)',
    };
  }
  if (existing === rendered) {
    return { action: 'preserve', path: relPath, reason: 'Already up to date' };
  }
  return { action: 'update', path: relPath, content: rendered, reason: 'Refresh managed wiring file' };
}

function planExistingLefthookExtension(repoRoot: string): WireFileOp {
  const relPath = 'lefthook.yml';
  const full = assertInsideRepo(repoRoot, relPath);
  const existing = readFileSync(full, 'utf8');

  let doc: ReturnType<typeof parseDocument>;
  try {
    doc = parseDocument(existing);
    if (doc.errors.length > 0) {
      return {
        action: 'conflict',
        path: relPath,
        reason: `Existing lefthook.yml has YAML syntax errors: ${doc.errors[0]?.message ?? 'parse error'}`,
      };
    }
  } catch (error) {
    return {
      action: 'conflict',
      path: relPath,
      reason: `Unable to parse existing lefthook.yml: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  if (!isMap(doc.contents)) {
    return {
      action: 'conflict',
      path: relPath,
      reason: `Existing lefthook.yml root is not a YAML mapping; add "extends: [${LEFTHOOK_EXTEND_PATH}]" manually`,
    };
  }

  const extendsNode = doc.get('extends', true);
  if (isSeq(extendsNode)) {
    const items = extendsNode.toJSON() as unknown[];
    if (items.includes(LEFTHOOK_EXTEND_PATH)) {
      return { action: 'preserve', path: relPath, reason: `Already extends ${LEFTHOOK_EXTEND_PATH}` };
    }
    extendsNode.add(LEFTHOOK_EXTEND_PATH);
  } else if (extendsNode === undefined) {
    doc.set('extends', [LEFTHOOK_EXTEND_PATH]);
  } else {
    return {
      action: 'conflict',
      path: relPath,
      reason: `Existing lefthook.yml has non-list "extends"; add "${LEFTHOOK_EXTEND_PATH}" manually`,
    };
  }

  const updated = doc.toString();
  assertValidYaml(updated, relPath);
  return {
    action: 'update',
    path: relPath,
    content: updated,
    reason: `Extend existing lefthook.yml with ${LEFTHOOK_EXTEND_PATH}`,
  };
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(',')}}`;
}

/**
 * Merge Repo Seed hooks into an existing host `.pre-commit-config.yaml` strictly in place
 * so host YAML anchors, aliases, comments, and custom hook IDs are preserved verbatim.
 * Reports a conflict instead of overwriting if an existing entry with the same Repo Seed ID
 * differs from the generated definition (unless `force` is passed).
 */
function planExistingPreCommitMerge(
  repoRoot: string,
  hooks: readonly HookContribution[],
  force: boolean,
): WireFileOp {
  const relPath = '.pre-commit-config.yaml';
  const full = assertInsideRepo(repoRoot, relPath);
  const existing = readFileSync(full, 'utf8');

  let doc: ReturnType<typeof parseDocument>;
  try {
    doc = parseDocument(existing);
    if (doc.errors.length > 0) {
      return {
        action: 'conflict',
        path: relPath,
        reason: `Existing .pre-commit-config.yaml has YAML syntax errors: ${doc.errors[0]?.message ?? 'parse error'}`,
      };
    }
  } catch (error) {
    return {
      action: 'conflict',
      path: relPath,
      reason: `Unable to parse .pre-commit-config.yaml: ${error instanceof Error ? error.message : String(error)}`,
    };
  }

  if (!isMap(doc.contents)) {
    return {
      action: 'conflict',
      path: relPath,
      reason: 'Existing .pre-commit-config.yaml root is not a YAML mapping',
    };
  }

  const reposNode = doc.get('repos', true);
  if (!isSeq(reposNode)) {
    return {
      action: 'conflict',
      path: relPath,
      reason: 'Existing .pre-commit-config.yaml does not define a "repos" list',
    };
  }

  const desiredHooks = hooks.map(mapHookToPreCommitEntry);

  // Collect ALL `repo: local` entries so hooks placed in a second local repo block
  // are never duplicated or missed during conflict detection.
  const localRepoMaps = reposNode.items.filter((item) => isMap(item) && item.get('repo') === 'local');

  if (localRepoMaps.length > 0) {
    const localHookSeqs: Array<ReturnType<typeof doc.createNode>> = [];
    for (const repoMap of localRepoMaps) {
      if (!isMap(repoMap)) continue;
      const hooksNode = repoMap.get('hooks', true);
      if (!isSeq(hooksNode)) {
        return {
          action: 'conflict',
          path: relPath,
          reason: 'Existing local repo entry in .pre-commit-config.yaml has non-list "hooks"',
        };
      }
      localHookSeqs.push(hooksNode);
    }

    const primaryHooksSeq = localHookSeqs[0]!;
    let changed = false;

    for (const desired of desiredHooks) {
      const desiredId = String(desired.id);
      let matchedSeq: typeof primaryHooksSeq | undefined;
      let matchedIdx = -1;

      for (const seq of localHookSeqs) {
        if (!isSeq(seq)) continue;
        const idx = seq.items.findIndex((item) => isMap(item) && item.get('id') === desiredId);
        if (idx !== -1) {
          matchedSeq = seq;
          matchedIdx = idx;
          break;
        }
      }

      if (!matchedSeq || matchedIdx === -1) {
        if (isSeq(primaryHooksSeq)) {
          primaryHooksSeq.add(doc.createNode(desired));
          changed = true;
        }
      } else if (isSeq(matchedSeq)) {
        const existingNode = matchedSeq.items[matchedIdx];
        const existingObj = isMap(existingNode) ? existingNode.toJSON() : undefined;
        if (stableJson(existingObj) === stableJson(desired)) {
          continue;
        }
        if (!force) {
          return {
            action: 'conflict',
            path: relPath,
            reason: `Hook "${desiredId}" in .pre-commit-config.yaml differs from Repo Seed definition (resolve manually or pass --force)`,
          };
        }
        matchedSeq.items[matchedIdx] = doc.createNode(desired);
        changed = true;
      }
    }

    if (!changed) {
      return { action: 'preserve', path: relPath, reason: 'Repo Seed hooks already up to date in .pre-commit-config.yaml' };
    }
  } else {
    reposNode.add(
      doc.createNode({
        repo: 'local',
        hooks: desiredHooks,
      }),
    );
  }

  const updated = doc.toString();
  assertValidYaml(updated, relPath);
  return {
    action: 'update',
    path: relPath,
    content: updated,
    reason: 'Merge Repo Seed local hooks into existing .pre-commit-config.yaml',
  };
}

/**
 * Plan non-destructive Git hook and CI workflow wiring from active package contributions.
 */
export function planWiring(input: PlanWiringInput): WirePlan {
  const force = Boolean(input.force);
  const hookProvider = resolveHookProvider(input.repoRoot, input.profile, input.hooks ?? 'auto');
  const ciProvider: CiProviderOption = input.ci ?? 'github';
  const { hooks, ciSteps } = collectContributions(input.profile, input.packages);
  const operations: WireFileOp[] = [];

  if (hookProvider === 'lefthook' && hooks.length > 0) {
    const lefthookPath = assertInsideRepo(input.repoRoot, 'lefthook.yml');
    const body = renderLefthookBody(hooks);
    if (existsSync(lefthookPath) && !inspectManagedYaml(readFileSync(lefthookPath, 'utf8')).managed && !force) {
      operations.push(planManagedYamlFile(input.repoRoot, LEFTHOOK_EXTEND_PATH, body, force));
      operations.push(planExistingLefthookExtension(input.repoRoot));
    } else {
      operations.push(planManagedYamlFile(input.repoRoot, 'lefthook.yml', body, force));
    }
  } else if (hookProvider === 'pre-commit' && hooks.length > 0) {
    const preCommitPath = assertInsideRepo(input.repoRoot, '.pre-commit-config.yaml');
    const body = renderPreCommitBody(hooks);
    if (existsSync(preCommitPath) && !inspectManagedYaml(readFileSync(preCommitPath, 'utf8')).managed) {
      operations.push(planExistingPreCommitMerge(input.repoRoot, hooks, force));
    } else {
      operations.push(planManagedYamlFile(input.repoRoot, '.pre-commit-config.yaml', body, force));
    }
  }

  if (ciProvider === 'github' && ciSteps.length > 0) {
    const workflowBody = renderGithubWorkflowBody(input.profile, ciSteps, input.seedVersion);
    operations.push(planManagedYamlFile(input.repoRoot, GITHUB_WORKFLOW_PATH, workflowBody, force));
  }

  return {
    hookProvider,
    ciProvider,
    operations,
    hasConflicts: operations.some((op) => op.action === 'conflict'),
  };
}

export function applyWirePlan(repoRoot: string, plan: WirePlan, options: { readonly dryRun?: boolean } = {}): void {
  if (plan.hasConflicts) {
    throw new Error('Cannot apply wire plan with unresolved conflicts.');
  }
  if (options.dryRun) return;

  for (const op of plan.operations) {
    if (op.action === 'create' || op.action === 'update') {
      const full = assertInsideRepo(repoRoot, op.path);
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, op.content, 'utf8');
    }
  }
}
