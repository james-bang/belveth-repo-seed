/** Exercise real public commands in a copied repository, including committed recovery and rejecting violations. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const seed = resolve(import.meta.dirname, '../../..')
const workspace = mkdtempSync(join(tmpdir(), 'belveth-seed-acceptance-'))
let root = join(workspace, 'origin')
const results: { name: string; command: string; expectedExit: number; actualExit: number | null; output: string }[] = []
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_DEFAULT_HASH: 'sha1', DSH_ARCHIVE_BASE_REF: 'HEAD' }
const run = (name: string, executable: string, args: string[], expectedExit = 0, contains?: string): string => {
  const result = spawnSync(executable, args, { cwd: root, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ name, command: [executable, ...args].join(' '), expectedExit, actualExit: result.status, output })
  assert.equal(result.status, expectedExit, `${name}\n${output}`)
  if (contains) assert.ok(output.includes(contains), `${name}: expected diagnostic ${contains}\n${output}`)
  console.log(`PASS ${name}`)
  return output
}
const pnpm = (name: string, command: string, args: string[] = [], code = 0, contains?: string): string => {
  const commands: Record<string, string[]> = {
    'verify-translation-pairing': ['i18n', args.includes('--write') ? 'confirm' : 'check'],
    'gen-translation-brief': ['i18n', 'brief'],
    'verify-translation-prompt': ['i18n', 'check-prompt'],
    'verify-md-links': ['lint'], 'verify-md-wrap': ['lint'],
    'verify-doc-budgets': ['docs', 'budgets'],
  }
  return commands[command] ? run(name, process.execPath, ['packages/cli/dist/cli.js', ...commands[command], ...args.filter(arg => arg !== '--write')], code, contains)
    : run(name, 'pnpm', ['run', command, ...args], code, contains)
}
const write = (path: string, text: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
const original = (path: string): string => readFileSync(join(root, path), 'utf8')
const mutate = (path: string, body: () => void): void => {
  const before = original(path)
  try { body() } finally { write(path, before) }
}
let complete = false
let baselineRevision = ''
try {
  mkdirSync(root)
  for (const name of ['.belveth', 'docs', '.agents', '.github', 'migration', 'packages', 'scripts']) cpSync(join(seed, name), join(root, name), { recursive: true, verbatimSymlinks: true, filter: source => !['node_modules', '.artifacts', 'dist', 'materials'].includes(source.split('/').at(-1)!) })
  for (const name of ['AGENTS.md', 'README.md', 'README.zh.md', 'README.i18n.yaml', 'LICENSE', 'NOTICE', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.gitignore']) cpSync(join(seed, name), join(root, name))
  run('install independent workspace', 'pnpm', ['install', '--frozen-lockfile'])
  pnpm('build independent CLI', 'build:cli')
  run('initialize independent Git database', 'git', ['init', '--quiet', '--initial-branch=main'])
  run('set fixture author', 'git', ['config', 'user.name', 'Seed acceptance'])
  run('set fixture email', 'git', ['config', 'user.email', 'seed-acceptance@example.invalid'])
  run('stage independent seed', 'git', ['add', '.'])
  run('commit recovery baseline', 'git', ['commit', '--quiet', '-m', 'Independent seed baseline'])
  baselineRevision = run('identify independent baseline', 'git', ['rev-parse', 'HEAD']).trim()
  pnpm('baseline public aggregate', 'test:docs')
  pnpm('baseline frozen evidence', 'verify-migration')
  pnpm('independent tool typecheck', 'lint')
  pnpm('independent CLI regression tests', 'test:tools')

  const en = '# Recovery example\n\nEnglish | [中文](workflow.zh.md)\n\n## Behavior\n\nEither language can lead an update.\n'
  const zh = '# 恢复示例\n\n[English](workflow.md) | 中文\n\n## 行为\n\n任一语言都可以先修改。\n'
  write('docs/acceptance/workflow.md', en)
  pnpm('missing counterpart rejected in a new directory', 'verify-translation-pairing', ['docs/acceptance/workflow.md'], 1, 'workflow')
  write('docs/acceptance/workflow.zh.md', zh)
  pnpm('confirm reviewed bilingual pair', 'verify-translation-pairing', ['--write', 'docs/acceptance/workflow.md'])
  run('stage reviewed pair', 'git', ['add', 'docs/acceptance'])
  run('commit reviewed pair', 'git', ['commit', '--quiet', '-m', 'Confirm bilingual example'])
  run('clone committed source without local snapshot refs', 'git', ['clone', '--no-local', root, join(workspace, 'clone')])
  root = join(workspace, 'clone')
  assert.ok(lstatSync(join(root, 'docs')).isDirectory())
  assert.ok(!lstatSync(join(root, 'docs')).isSymbolicLink())
  assert.ok(existsSync(join(root, 'scripts/maintenance/verify-capabilities.ts')))
  assert.ok(existsSync(join(root, 'scripts/maintenance/verify-migration.ts')))
  assert.ok(existsSync(join(root, 'scripts/maintenance/tsconfig.json')))
  assert.ok(!existsSync(join(root, 'tsconfig.json')))
  assert.ok(!existsSync(join(root, 'migration/scripts/verify-migration.ts')))
  assert.ok(!existsSync(join(root, 'packages/cli/test')))
  assert.ok(existsSync(join(root, 'packages/cli/src/wiki/lint.ts')))
  assert.ok(!existsSync(join(root, 'packages/cli/src/wiki-lint.ts')))
  assert.ok(!existsSync(join(root, 'packages/cli/src/upstream/markdown/lint/okf-runner.ts')))
  assert.equal(run('clone does not inherit private snapshot refs', 'git', ['for-each-ref', '--format=%(refname)', 'refs/dsh/translation-pairing/snapshots']).trim(), '')
  run('install cloned workspace', 'pnpm', ['install', '--frozen-lockfile'])
  pnpm('build CLI in fresh clone', 'build:cli')
  pnpm('fresh clone maintenance and CLI types pass', 'lint')
  write('scripts/maintenance/typecheck-acceptance.ts', 'const maintenanceTypecheckProbe: never = "typecheck must reject this";\n')
  try {
    pnpm('maintenance type error rejected by root lint', 'lint', [], 2, 'scripts/maintenance/typecheck-acceptance.ts')
  } finally {
    rmSync(join(root, 'scripts/maintenance/typecheck-acceptance.ts'))
  }
  pnpm('restored maintenance and CLI types pass', 'lint')
  run('set clone author', 'git', ['config', 'user.name', 'Seed acceptance'])
  run('set clone email', 'git', ['config', 'user.email', 'seed-acceptance@example.invalid'])
  pnpm('fresh clone source pair is recoverable', 'verify-translation-pairing', ['--cached', 'docs/acceptance/workflow.md'])
  assert.ok(!existsSync(join(root, 'docs/i18n')), 'project documents must not alias delivered rules')
  assert.ok(existsSync(join(root, 'packages/cli/assets/docs/i18n/terminology.md')))
  const en2 = en.replace('Either language can lead an update.', 'Either language can lead an update; review the counterpart before confirmation.')
  const zh2 = zh.replace('任一语言都可以先修改。', '任一语言都可以先修改；确认前需要审查另一侧。')
  write('docs/acceptance/workflow.md', en2)
  pnpm('English-only drift rejected by aggregate', 'test:docs', [], 1, 'workflow')
  const brief = pnpm('recover committed English baseline', 'gen-translation-brief', ['docs/acceptance/workflow.md'])
  assert.ok(brief.includes('Either language can lead an update.'))
  assert.ok(brief.includes('review the counterpart'))
  write('docs/acceptance/workflow.zh.md', zh2)
  pnpm('confirm English-led update', 'verify-translation-pairing', ['--write', 'docs/acceptance/workflow.md'])
  pnpm('English-led pair accepted', 'verify-translation-pairing', ['docs/acceptance/workflow.md'])

  const zh3 = zh2.replace('确认前需要审查另一侧。', '确认前需要审查另一侧，并保留未修改的正文。')
  const en3 = en2.replace('before confirmation.', 'before confirmation and preserve untouched prose.')
  write('docs/acceptance/workflow.zh.md', zh3)
  pnpm('Chinese-only drift rejected', 'verify-translation-pairing', ['docs/acceptance/workflow.zh.md'], 1, 'workflow')
  const zhBrief = pnpm('recover uncommitted Chinese confirmation', 'gen-translation-brief', ['docs/acceptance/workflow.zh.md'])
  assert.ok(zhBrief.includes('确认前需要审查另一侧'))
  assert.ok(zhBrief.includes('保留未修改'))
  write('docs/acceptance/workflow.md', en3)
  pnpm('confirm Chinese-led update', 'verify-translation-pairing', ['--write', 'docs/acceptance/workflow.zh.md'])

  mutate('docs/acceptance/workflow.md', () => {
    write('docs/acceptance/workflow.md', en3 + '\n[Broken](missing.md)\n')
    pnpm('broken link rejected by aggregate', 'test:docs', [], 1, 'missing.md')
  })
  mutate('docs/acceptance/workflow.md', () => {
    write('docs/acceptance/workflow.md', en3 + '\nA paragraph split\nacross physical lines.\n')
    pnpm('hard wrap rejected by aggregate', 'test:docs', [], 1, 'hard-wrapped')
  })
  mutate('packages/cli/src/markdown/README.md', () => {
    write('packages/cli/src/markdown/README.md', original('packages/cli/src/markdown/README.md') + '\n[Broken](missing-script-doc.md)\n')
    pnpm('nested script README broken link rejected by aggregate', 'test:docs', [], 1, 'missing-script-doc.md')
  })
  mutate('packages/cli/src/markdown/README.md', () => {
    write('packages/cli/src/markdown/README.md', original('packages/cli/src/markdown/README.md') + '\nA script paragraph split\nacross physical lines.\n')
    pnpm('nested script README hard wrap rejected by aggregate', 'test:docs', [], 1, 'hard-wrapped')
  })
  const migrationDesign = 'migration/designs/completed/2026_09_15-01-第一批迁移内容与验收设计.md'
  mutate(migrationDesign, () => {
    write(migrationDesign, original(migrationDesign) + '\n[Broken](missing-migration-design.md)\n')
    pnpm('migration design links scanned', 'test:docs', [], 1, 'missing-migration-design.md')
  })
  mutate(migrationDesign, () => {
    write(migrationDesign, original(migrationDesign) + '\nA design paragraph\nsplit across lines.\n')
    pnpm('migration design paragraphs scanned', 'test:docs', [], 1, 'hard-wrapped')
  })
  const migrationRecord = 'migration/records/batch-one/acceptance.md'
  mutate(migrationRecord, () => {
    write(migrationRecord, original(migrationRecord) + '\n[Broken](missing-migration-record.md)\n')
    pnpm('migration record links scanned', 'test:docs', [], 1, 'missing-migration-record.md')
  })
  mutate(migrationRecord, () => {
    write(migrationRecord, original(migrationRecord) + '\nA record paragraph\nsplit across lines.\n')
    pnpm('migration record paragraphs scanned', 'test:docs', [], 1, 'hard-wrapped')
  })
  mutate('docs/acceptance/workflow.zh.md', () => {
    write('docs/acceptance/workflow.zh.md', zh3 + '\n### 多余章节\n')
    pnpm('structural mismatch rejected', 'verify-translation-pairing', ['docs/acceptance/workflow.md'], 1, 'workflow')
  })
  mutate('.belveth/docs/doc-budgets.manifest.json', () => {
    write('.belveth/docs/doc-budgets.manifest.json', JSON.stringify({ 'AGENTS.md': 1 }))
    pnpm('budget overflow rejected by aggregate', 'test:docs', [], 1, 'exceeds')
  })
  mutate('.agents/skills/dsh-translate-docs/agents/openai.yaml', () => {
    write('.agents/skills/dsh-translate-docs/agents/openai.yaml', 'policy:\n  allow_implicit_invocation: true\n')
    pnpm('manual-only mismatch rejected by aggregate', 'test:docs', [], 1, 'manual-only')
  })
  mutate('packages/cli/src/markdown/markdown.ts', () => {
    write('packages/cli/src/markdown/markdown.ts', original('packages/cli/src/markdown/markdown.ts') + '\n// Undocumented adaptation\n')
    pnpm('legacy evolves without refreshing DSH hashes', 'verify-migration')
  })
  for (const unrecorded of ['packages/cli/src/markdown/unrecorded.ts', 'packages/cli/tests/adoption/unrecorded.ts', 'packages/cli/tests/adoption/fixtures/unrecorded.py']) {
    write(unrecorded, '')
    try {
      pnpm(`new legacy file ${unrecorded} needs no DSH ledger entry`, 'verify-migration')
    } finally {
      rmSync(join(root, unrecorded))
    }
  }
  mutate('packages/cli/src/config.ts', () => {
    write('packages/cli/src/config.ts', original('packages/cli/src/config.ts') + '\n// Unrecorded OpenKnowledge adaptation\n')
    pnpm('CLI evolves without refreshing import hashes', 'verify-migration')
  })
  const frozenLedger = original('migration/files.json')
  const ledger = JSON.parse(frozenLedger) as {
    files: { original: string | null; patch: string | null }[]
    historicalFiles: { original: string | null; patch: string | null }[]
    references: { path: string }[]
  }
  for (const [name, path] of [
    ['CLI original', ledger.files.find(file => file.original !== null)!.original!],
    ['CLI patch', ledger.files.find(file => file.patch !== null)!.patch!],
    ['DSH original', ledger.historicalFiles.find(file => file.original !== null)!.original!],
    ['DSH patch', ledger.historicalFiles.find(file => file.patch !== null)!.patch!],
    ['recorded reference', ledger.references[0].path],
  ]) {
    mutate(path, () => {
      write(path, original(path) + '\nAltered historical evidence.\n')
      pnpm(`changed ${name} rejected`, 'verify-migration', [], 1, path)
      if (name === 'CLI original') {
        pnpm('daily documentation checks do not require import hash updates', 'test:docs')
        pnpm('full self-check retains evidence protection', 'test:all', [], 1, 'preserved evidence changed')
      }
    })
  }
  const missingEvidence = ledger.files.find(file => file.original !== null)!.original!
  const evidenceBytes = readFileSync(join(root, missingEvidence))
  try {
    rmSync(join(root, missingEvidence))
    pnpm('missing frozen evidence rejected', 'verify-migration', [], 1, 'recorded file is missing')
  } finally {
    writeFileSync(join(root, missingEvidence), evidenceBytes)
  }
  assert.equal(original('migration/files.json'), frozenLedger)
  pnpm('restored frozen evidence passes', 'verify-migration')
  mutate('docs/acceptance/workflow.i18n.yaml', () => {
    write('docs/acceptance/workflow.i18n.yaml', original('docs/acceptance/workflow.i18n.yaml').replace(/workflow.md: [a-f0-9]{40}/, `workflow.md: ${'1'.repeat(40)}`))
    pnpm('missing recovery object fails loudly', 'gen-translation-brief', ['docs/acceptance/workflow.md'], 2, 'git cat-file')
  })
  write('docs/acceptance/workflow.md', en3 + '\n```sh\nprintf one\n```\n')
  write('docs/acceptance/workflow.zh.md', zh3 + '\n```sh\nprintf one\n```\n')
  pnpm('confirm shared code example', 'verify-translation-pairing', ['--write', 'docs/acceptance/workflow.md'])
  write('docs/acceptance/workflow.md', original('docs/acceptance/workflow.md').replace('printf one', 'printf two'))
  pnpm('apply code-fence-only update', 'gen-translation-brief', ['--apply', 'docs/acceptance/workflow.md'])
  assert.ok(original('docs/acceptance/workflow.zh.md').includes('printf two'))
  pnpm('confirm mechanical update', 'verify-translation-pairing', ['--write', 'docs/acceptance/workflow.md'])
  pnpm('restored aggregate passes', 'test:docs')
  complete = true
} finally {
  mkdirSync(join(seed, 'migration/.artifacts'), { recursive: true })
  writeFileSync(join(seed, 'migration/.artifacts/acceptance.json'), JSON.stringify({ complete, baselineRevision, manifestHash: createHash('sha256').update(readFileSync(join(seed, 'migration/files.json'))).digest('hex'), node: process.version, source: 'c291e7961a515f6d7af9304e7fd1d257929aef26', isolatedRoot: root, results }, null, 2) + '\n')
  if (complete) rmSync(workspace, { recursive: true, force: true })
  else console.error(`Failed fixture retained for diagnosis: ${root}`)
}
