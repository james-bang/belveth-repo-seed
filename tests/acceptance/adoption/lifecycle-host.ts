import { writeHostConfig } from '../../helpers/config.ts';
/** Lifecycle exercises reuse adopted Git checkpoints; no host installation or removal API is delivered. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { appendFileSync, constants, cpSync, existsSync, readFileSync, readdirSync, readlinkSync, symlinkSync } from 'node:fs'
import { dirname, join } from 'node:path'

export const installedCli = 'node_modules/.bin/repo-seed'

export interface LifecycleHost {
  seed: string
  root: string
  name: string
  selected: string[]
  stableFiles: Map<string, Buffer>
  run: (root: string, label: string, command: string[], expected?: number, diagnostic?: string, input?: string) => string
  write: (root: string, path: string, text: string) => void
  check: (root: string, label: string, expected?: number, diagnostic?: string) => string
  markNegativeControl: () => void
  lastResult: () => { stdout: string; stderr: string }
  transitionStart?: LifecycleSnapshot
}

interface LifecycleSnapshot {
  retained: string[]
  files: Record<string, string>
  commands: Record<string, string>
  gitConfig: string
  refs: string
  status: string
  stagedDiff: string
}

export const lifecycleResults: { host: string; scenario: string; before: string[]; after: string[]; baseline: string; beforeState: LifecycleSnapshot; afterState: LifecycleSnapshot }[] = []

export function checkpoint(host: LifecycleHost, label: string): string {
  host.run(host.root, `${label}: stage`, ['git', 'add', '.'])
  host.run(host.root, `${label}: commit`, ['git', 'commit', '--allow-empty', '-m', label])
  return host.run(host.root, `${label}: baseline`, ['git', 'rev-parse', 'HEAD']).trim()
}

export function forkHost(host: LifecycleHost, scenario: string, dependencies?: 'copy' | true): LifecycleHost {
  const root = join(dirname(host.root), `${host.name}-${scenario}`)
  host.run(host.root, `${scenario}: independent checkpoint clone`, ['git', 'clone', '--no-local', host.root, root])
  host.run(root, `${scenario}: fixture identity`, ['git', 'config', 'user.name', 'Seed acceptance'])
  host.run(root, `${scenario}: fixture email`, ['git', 'config', 'user.email', 'seed@example.invalid'])
  appendFileSync(join(root, '.git/info/exclude'), '\n/.host-private\n')
  host.write(root, '.host-private/input.json', '[7, -2]\n')
  if (dependencies === true) {
    assert.ok(!existsSync(join(root, 'node_modules')))
    if (existsSync(join(root, 'pnpm-lock.yaml'))) host.run(root, `${scenario}: clean locked dependency installation`, ['pnpm', 'install', '--offline', '--frozen-lockfile'])
  } else if (dependencies === 'copy') {
    // The parallel lifecycle branches temporarily replace files in their installed packages.
    cpSync(join(host.root, 'node_modules'), join(root, 'node_modules'), { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE })
  } else if (existsSync(join(host.root, 'node_modules'))) {
    // A trailing-slash .gitignore entry does not ignore this fixture's directory symlink.
    appendFileSync(join(root, '.git/info/exclude'), '\n/node_modules\n')
    symlinkSync(join(host.root, 'node_modules'), join(root, 'node_modules'), 'dir')
  }
  const fork = { ...host, root, name: `${host.name}-${scenario}` }
  fork.transitionStart = snapshot(fork, host.transitionStart?.retained ?? ['foundation', ...host.selected])
  return fork
}

export function hostState(host: LifecycleHost): string {
  const files: Record<string, string> = {}
  function visit(directory: string): void {
    for (const entry of readdirSync(join(host.root, directory), { withFileTypes: true })) {
      if (['.git', 'node_modules', '__pycache__', '.artifacts'].includes(entry.name)) continue
      const path = directory ? `${directory}/${entry.name}` : entry.name
      if (entry.isDirectory()) visit(path)
      else files[path] = createHash('sha256').update(entry.isSymbolicLink() ? readlinkSync(join(host.root, path)) : readFileSync(join(host.root, path))).digest('hex')
    }
  }
  visit('')
  return JSON.stringify({
    files: Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b))),
    status: host.run(host.root, 'inventory index and worktree', ['git', 'status', '--porcelain=v1']),
    diff: host.run(host.root, 'inventory staged diff', ['git', 'diff', '--cached', '--binary']),
    refs: host.run(host.root, 'inventory recovery refs', ['git', 'show-ref']),
    config: host.run(host.root, 'inventory local config', ['git', 'config', '--local', '--list']),
  })
}

function snapshot(host: LifecycleHost, retained: string[]): LifecycleSnapshot {
  const state = JSON.parse(hostState(host))
  return { retained, files: state.files, commands: JSON.parse(readFileSync(join(host.root, 'package.json'), 'utf8')).scripts, gitConfig: state.config, refs: state.refs, status: state.status, stagedDiff: state.diff }
}

export function preflight(host: LifecycleHost, retain: string[], base: string, expected = 0, diagnostic?: string): void {
  const before = hostState(host)
  host.run(host.seed, 'read-only exit preflight', [process.execPath, 'scripts/maintenance/verify-capabilities.ts', '--host', host.root, '--retain', retain.join(','), '--base', base], expected, diagnostic)
  assert.equal(hostState(host), before, 'exit preflight wrote host files, index, refs or config')
}

export function recordLifecycle(host: LifecycleHost, scenario: string, retain: string[], baseline: string): void {
  const afterState = snapshot(host, retain)
  assert.ok(host.transitionStart, 'lifecycle recording requires an independent checkpoint clone')
  lifecycleResults.push({ host: host.name, scenario, before: host.transitionStart.retained, after: retain, baseline, beforeState: host.transitionStart, afterState })
  host.transitionStart = afterState
}

export function businessTask(host: LifecycleHost, label: string): void {
  const before = hostState(host)
  host.run(host.root, `${label}: business checks`, ['python3', '-m', 'unittest', '-v'], 0, 'OK')
  const valid = host.run(host.root, `${label}: report`, ['python3', 'report.py'], 0, undefined, '[2, -1, 3]\n')
  assert.deepEqual(JSON.parse(valid), { count: 3, total: 4 })
  host.run(host.root, `${label}: invalid input`, ['python3', 'report.py'], 2, 'expected a JSON list of integers', '[true]\n')
  assert.equal(host.lastResult().stdout, '', `${label}: invalid input must not produce a result`)
  assert.ok(host.lastResult().stderr.includes('expected a JSON list of integers'))
  assert.deepEqual(JSON.parse(host.run(host.root, `${label}: recover`, ['python3', 'report.py'], 0, undefined, '[]\n')), { count: 0, total: 0 })
  assert.equal(hostState(host), before, `${label}: business operations changed project state`)
}

/** Fault injection targets the installed bundle that the real aggregate executes. */
export function disableRule(bundle: string, checker: string): string {
  const names: Record<string, string> = {
    'verify-md-links': 'checkLinks', 'verify-md-wrap': 'checkWrap',
    'verify-skill-invocation-metadata': 'checkSkillMetadata', 'verify-translation-prompt': 'checkTranslationPrompt',
    'verify-doc-budgets': 'checkBudgets', 'verify-translation-pairing': 'checkPairing',
    'verify-agent-note-classification': 'checkNoteTree', 'verify-agent-note-format': 'checkNoteFormat',
    'verify-archived-agent-notes': 'checkArchive',
  }
  const name = names[checker]!
  const declaration = `function ${name}(`
  assert.ok(bundle.includes(declaration), `missing bundled rule ${name}`)
  return bundle.replace(declaration, `function ${name}(){return {status:'passed',failures:[],diagnostics:[],files:[],ran:[]}}\nfunction disabled_${name}(`)
}

export function selectChecks(host: LifecycleHost, checks: string[]): void {
  writeHostConfig(host.root, { checks })
}
