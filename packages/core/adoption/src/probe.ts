import { existsSync, globSync, lstatSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { cleanGitEnv, spawnGit } from '../../../util/git/src/index.ts';
import { HostProfileSchema, type CommandBinding, type HostProfile } from './schema.ts';

function hasFile(root: string, rel: string): boolean {
  return existsSync(resolve(root, rel));
}

function readTextIfExists(root: string, rel: string): string | undefined {
  const full = resolve(root, rel);
  if (!existsSync(full)) return undefined;
  try {
    return readFileSync(full, 'utf8');
  } catch {
    return undefined;
  }
}

function detectDefaultBranch(root: string): string {
  const env = cleanGitEnv(root);
  const sym = spawnGit(['-C', root, 'symbolic-ref', '--short', 'HEAD'], { env });
  if (!sym.error && sym.status === 0) {
    const branch = sym.stdout.toString('utf8').trim();
    if (branch === 'main' || branch === 'master') return branch;
  }
  const refs = spawnGit(['-C', root, 'branch', '--list', 'main', 'master'], { env });
  if (!refs.error && refs.status === 0) {
    const names = refs.stdout
      .toString('utf8')
      .split('\n')
      .map((line) => line.replace(/^\*?\s*/, '').trim())
      .filter(Boolean);
    if (names.includes('main')) return 'main';
    if (names.includes('master')) return 'master';
  }
  return 'main';
}

function detectSubdirCount(root: string, rel: string): number {
  const full = resolve(root, rel);
  if (!existsSync(full)) return 0;
  try {
    return readdirSync(full).filter((entry) => {
      try {
        return statSync(join(full, entry)).isDirectory();
      } catch {
        return false;
      }
    }).length;
  } catch {
    return 0;
  }
}

const AGENTS_PROBE_EXCLUDES = [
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

function discoverExistingAgentsBudgets(root: string): Array<{
  readonly path: string;
  readonly target: number;
  readonly ceiling: number;
  readonly unit: 'tokens_approx';
}> {
  const paths = new Set<string>(['AGENTS.md']);
  const matches = globSync(['AGENTS.md', '**/AGENTS.md', '.agents/**/AGENTS.md', '.github/**/AGENTS.md'], {
    cwd: root,
    exclude: [...AGENTS_PROBE_EXCLUDES],
  });
  for (const match of matches) {
    const normalized = match.split(sep).join('/');
    if (normalized.startsWith('snapshots/') && normalized !== 'snapshots/AGENTS.md') continue;
    const stat = lstatSync(resolve(root, normalized), { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) continue;
    paths.add(normalized);
  }
  return [...paths]
    .sort((a, b) => (a === 'AGENTS.md' ? -1 : b === 'AGENTS.md' ? 1 : a.localeCompare(b)))
    .map((path) => ({ path, target: 1600, ceiling: 2000, unit: 'tokens_approx' as const }));
}

function unconfigured(reason: string): CommandBinding {
  return { status: 'unconfigured', reason };
}

function configured(cmd: string): CommandBinding {
  return { status: 'configured', cmd };
}

/**
 * Perform a read-only probe of a target repository and build an initial HostProfile.
 * Only populates commands backed by real manifest files; leaves uncertain commands explicitly unconfigured.
 */
export function probeHost(
  repoRoot: string,
  selection: { readonly bundles: readonly string[]; readonly packages: readonly string[] },
): HostProfile {
  const stacks = new Set<HostProfile['host']['stack'][number]>();
  const appKinds = new Set<HostProfile['host']['app_kind'][number]>();

  const pkgJsonText = readTextIfExists(repoRoot, 'package.json');
  const pyprojectText = readTextIfExists(repoRoot, 'pyproject.toml');
  const cargoText = readTextIfExists(repoRoot, 'Cargo.toml');
  const goModText = readTextIfExists(repoRoot, 'go.mod');

  let installCmd: CommandBinding = unconfigured('No supported install manifest detected');
  let lintCmd: CommandBinding = unconfigured('No linter configuration detected');
  let testUnitCmd: CommandBinding = unconfigured('No unit test command detected');
  let verifyEntryCmd: CommandBinding = unconfigured('Specify the real user-facing entry command (CLI/service/UI)');

  // Python detection
  if (pyprojectText !== undefined || hasFile(repoRoot, 'requirements.txt') || hasFile(repoRoot, 'setup.py')) {
    stacks.add('python');
    if (hasFile(repoRoot, 'uv.lock')) {
      installCmd = configured('uv sync');
    } else if (pyprojectText !== undefined) {
      installCmd = configured('pip install -e .');
    }
    if (pyprojectText?.includes('ruff') || hasFile(repoRoot, 'ruff.toml') || hasFile(repoRoot, '.ruff.toml')) {
      lintCmd = configured('ruff check .');
    }
    if (
      pyprojectText?.includes('pytest') ||
      hasFile(repoRoot, 'pytest.ini') ||
      hasFile(repoRoot, 'tests')
    ) {
      testUnitCmd = hasFile(repoRoot, 'uv.lock') ? configured('uv run pytest') : configured('pytest');
    }
    if (pyprojectText?.includes('[project.scripts]')) {
      appKinds.add('cli');
    }
  }

  // Rust detection
  if (cargoText !== undefined) {
    stacks.add('rust');
    installCmd = configured('cargo fetch');
    lintCmd = configured('cargo clippy --all-targets');
    testUnitCmd = configured('cargo test');
    if (hasFile(repoRoot, 'src/main.rs')) appKinds.add('cli');
    if (hasFile(repoRoot, 'src/lib.rs')) appKinds.add('library');
  }

  // Go detection
  if (goModText !== undefined) {
    stacks.add('go');
    installCmd = configured('go mod download');
    lintCmd = hasFile(repoRoot, '.golangci.yml') || hasFile(repoRoot, '.golangci.yaml')
      ? configured('golangci-lint run')
      : configured('go vet ./...');
    testUnitCmd = configured('go test ./...');
    if (hasFile(repoRoot, 'cmd')) appKinds.add('cli');
  }

  // TypeScript / Node detection
  if (pkgJsonText !== undefined || hasFile(repoRoot, 'tsconfig.json')) {
    stacks.add('typescript');
    const pm = hasFile(repoRoot, 'pnpm-lock.yaml')
      ? 'pnpm'
      : hasFile(repoRoot, 'yarn.lock')
        ? 'yarn'
        : hasFile(repoRoot, 'bun.lockb') || hasFile(repoRoot, 'bun.lock')
          ? 'bun'
          : 'npm';
    installCmd = configured(`${pm} install`);
    if (pkgJsonText !== undefined) {
      try {
        const parsed = JSON.parse(pkgJsonText) as {
          scripts?: Record<string, string>;
          bin?: unknown;
          dependencies?: Record<string, string>;
        };
        const scripts = parsed.scripts ?? {};
        if (scripts.lint) lintCmd = configured(`${pm} run lint`);
        else if (scripts.typecheck) lintCmd = configured(`${pm} run typecheck`);
        if (scripts.test) testUnitCmd = configured(`${pm} run test`);
        if (parsed.bin) appKinds.add('cli');
        if (parsed.dependencies?.react || parsed.dependencies?.vue || parsed.dependencies?.next) {
          appKinds.add('web-ui');
        }
      } catch {
        // Keep detected defaults if package.json is malformed.
      }
    }
  }

  if (hasFile(repoRoot, 'CMakeLists.txt')) {
    stacks.add('cpp');
  }

  if (stacks.size === 0) {
    stacks.add('generic');
  }
  if (appKinds.size === 0) {
    appKinds.add('library');
  }

  const isMonorepo =
    hasFile(repoRoot, 'pnpm-workspace.yaml') ||
    (cargoText?.includes('[workspace]') ?? false) ||
    detectSubdirCount(repoRoot, 'packages') >= 2;
  const topology: HostProfile['host']['topology'] = isMonorepo ? 'monorepo' : 'single-package';

  const existingDocs = hasFile(repoRoot, 'docs') ? 'docs' : undefined;
  const existingDocsGuide = hasFile(repoRoot, 'docs/AGENTS.md') ? 'docs/AGENTS.md' : undefined;
  const existingAdr = hasFile(repoRoot, 'docs/adr')
    ? 'docs/adr'
    : hasFile(repoRoot, 'adr')
      ? 'adr'
      : undefined;
  const existingPostmortem = hasFile(repoRoot, 'docs/postmortem') ? 'docs/postmortem' : undefined;
  const existingGuidelines = hasFile(repoRoot, 'docs/core-guidelines')
    ? 'docs/core-guidelines'
    : undefined;
  const existingDefensivePatterns = hasFile(repoRoot, 'docs/defensive-patterns')
    ? 'docs/defensive-patterns'
    : undefined;
  const existingTesting = hasFile(repoRoot, 'docs/testing.md') ? 'docs/testing.md' : undefined;
  const existingDevelopment = hasFile(repoRoot, 'docs/development.md') ? 'docs/development.md' : undefined;
  const existingWorkspace = hasFile(repoRoot, 'packages/AGENTS.md')
    ? 'packages/AGENTS.md'
    : hasFile(repoRoot, 'packages/README.md')
      ? 'packages/README.md'
      : undefined;
  const hooks: HostProfile['host']['existing_homes']['hooks'] = hasFile(repoRoot, 'lefthook.yml')
    ? 'lefthook'
    : hasFile(repoRoot, '.pre-commit-config.yaml')
      ? 'pre-commit'
      : hasFile(repoRoot, '.husky')
        ? 'husky'
        : 'none';

  return HostProfileSchema.parse({
    schema_version: 2,
    host: {
      stack: [...stacks],
      topology,
      app_kind: [...appKinds],
      default_branch: detectDefaultBranch(repoRoot),
      clients: ['claude-code', 'codex'],
      commands: {
        install: installCmd,
        lint: lintCmd,
        test_unit: testUnitCmd,
        verify_entry: verifyEntryCmd,
      },
      existing_homes: {
        docs: existingDocs,
        docs_guide: existingDocsGuide,
        decisions: existingAdr,
        postmortem: existingPostmortem,
        guidelines: existingGuidelines,
        defensive_patterns: existingDefensivePatterns,
        testing: existingTesting,
        development: existingDevelopment,
        workspace: existingWorkspace,
        hooks,
      },
    },
    bundles: [...selection.bundles],
    packages: [...selection.packages],
    options: {
      public_content: false,
      notes_mode: existingAdr ? 'existing-adr' : 'agents-notes',
    },
    checks: {
      docs_include: ['README*.md', 'AGENTS.md', 'docs/**/*.md', '.agents/**/*.md'],
      docs_ignore: ['.agents/notes/archived/**', '**/node_modules/**', 'externals/**', 'vendor/**'],
      budgets: discoverExistingAgentsBudgets(repoRoot),
    },
  });
}
