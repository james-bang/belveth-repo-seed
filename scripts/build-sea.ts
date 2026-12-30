import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const REPO_ROOT = resolve(import.meta.dirname, '..');
const DIST_DIR = resolve(REPO_ROOT, 'dist');
const SEA_BUNDLE = resolve(DIST_DIR, 'cli.sea.cjs');
const SEA_CONFIG = resolve(DIST_DIR, 'sea-config.json');
const BINARY_NAME = process.platform === 'win32' ? 'repo-seed.exe' : 'repo-seed';
const BINARY_PATH = resolve(DIST_DIR, BINARY_NAME);

function runChecked(cmd: string, args: readonly string[], label: string): void {
  const res = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (res.error) {
    throw new Error(`${label} failed to spawn: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(`${label} exited ${String(res.status)}:\n${res.stderr || res.stdout}`);
  }
}

function main(): void {
  mkdirSync(DIST_DIR, { recursive: true });

  // 1. Bundle all runtime dependencies into a single CommonJS file for Node SEA.
  const esbuildBin = resolve(
    REPO_ROOT,
    'node_modules/.bin',
    process.platform === 'win32' ? 'esbuild.cmd' : 'esbuild',
  );
  runChecked(
    esbuildBin,
    [
      'packages/core/cli/src/bin.ts',
      '--bundle',
      '--platform=node',
      '--format=cjs',
      '--target=node24',
      `--outfile=${SEA_BUNDLE}`,
    ],
    'esbuild SEA bundle',
  );

  // 2. Build standalone executable via Node's built-in --build-sea (Node >= 25.5 / 26).
  const seaConfig = {
    main: SEA_BUNDLE,
    output: BINARY_PATH,
    disableExperimentalSEAWarning: true,
    useCodeCache: false,
  };
  writeFileSync(SEA_CONFIG, `${JSON.stringify(seaConfig, null, 2)}\n`, 'utf8');

  try {
    runChecked(process.execPath, ['--build-sea', SEA_CONFIG], 'node --build-sea');
  } finally {
    if (existsSync(SEA_CONFIG)) rmSync(SEA_CONFIG, { force: true });
    if (existsSync(SEA_BUNDLE)) rmSync(SEA_BUNDLE, { force: true });
  }

  if (process.platform !== 'win32') {
    chmodSync(BINARY_PATH, 0o755);
  }

  // 3. Smoke-verify the standalone binary directly (zero Node invocation wrapper).
  const smoke = spawnSync(BINARY_PATH, ['--version'], {
    cwd: DIST_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (smoke.error || smoke.status !== 0) {
    throw new Error(
      `Standalone binary smoke test failed: ${smoke.error?.message ?? smoke.stderr ?? smoke.stdout}`,
    );
  }

  const sizeMb = (statSync(BINARY_PATH).size / (1024 * 1024)).toFixed(1);
  process.stdout.write(
    `Built standalone binary: ${BINARY_PATH} (${sizeMb} MB, version ${smoke.stdout.trim()})\n`,
  );
}

main();
