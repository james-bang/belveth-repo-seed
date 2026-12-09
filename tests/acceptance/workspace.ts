import { reportContext, writeReport } from './report.ts'
import { writeDocsConfig } from '../helpers/config.ts';
/** Exercise real public commands in a copied repository, including committed recovery and rejecting violations. */
import assert from 'node:assert/strict'
import { parse as parseYaml } from 'yaml'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { markdownFiles } from '../../modules/docs/src/checks/markdown-scope.ts'
import { parseMarkdown, visitMarkdown } from '../../modules/formats/src/markdown.ts'

const seed = resolve(import.meta.dirname, '../..')
const source = reportContext(seed)
const evidenceRevision = '511e68abda0a203c1a57ac2e425d5220eb2a220f'
const archiveRevision = '7c3a8c125b84547d216ca7c1a3e8bbc1d30f2e23'
const planningRevision = 'af8e9179fc9ab8525572757438f1696c43573d8c'
const archiveRevisions = [evidenceRevision, archiveRevision, planningRevision]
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
  return run(name, 'pnpm', ['run', command, ...args], code, contains)
}
const cli = (name: string, args: string[], code = 0, contains?: string): string =>
  run(name, process.execPath, ['dist/cli.js', ...args], code, contains)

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
  assert.ok(!existsSync(join(seed, 'packages')), 'the product must live at the repository root')
  const rootPackage = JSON.parse(readFileSync(join(seed, 'package.json'), 'utf8'))
  assert.equal(rootPackage.name, '@belveth/repo-seed')
  assert.ok(!rootPackage.dependencies[rootPackage.name] && !rootPackage.devDependencies[rootPackage.name], 'root package cannot depend on itself')
  const lock = parseYaml(readFileSync(join(seed, 'pnpm-lock.yaml'), 'utf8'))
  assert.deepEqual(Object.keys(lock.importers), ['.'])
  assert.deepEqual(parseYaml(readFileSync(join(seed, 'pnpm-workspace.yaml'), 'utf8')), { allowBuilds: { esbuild: true } })
  assert.ok(!existsSync(join(seed, '.belveth')), 'root tool configuration must live in .agents/repo-seed-config.yml')
  assert.ok(existsSync(join(seed, '.agents/repo-seed-config.yml')))
  for (const name of ['README.md', 'README.zh.md', 'README.i18n.yaml']) assert.ok(!existsSync(join(seed, '.agents', name)), name)
  assert.ok(!existsSync(join(seed, 'migration')), 'source checkout must retire the root migration directory')
  mkdirSync(root)
  for (const name of ['docs', '.agents', '.github', 'modules', 'cli', 'tests', 'scripts']) cpSync(join(seed, name), join(root, name), { recursive: true, verbatimSymlinks: true, filter: source => !['node_modules', '.artifacts', 'dist', 'materials'].includes(source.split('/').at(-1)!) })
  for (const name of ['AGENTS.md', 'README.md', 'README.zh.md', 'README.i18n.yaml',
    'CONTRIBUTING.md', 'CONTRIBUTING.zh.md', 'CONTRIBUTING.i18n.yaml',
    'CODE_OF_CONDUCT.md', 'CODE_OF_CONDUCT.zh.md', 'CODE_OF_CONDUCT.i18n.yaml',
    'SECURITY.md', 'SECURITY.zh.md', 'SECURITY.i18n.yaml',
    'ACCESSIBILITY.md', 'ACCESSIBILITY.zh.md', 'ACCESSIBILITY.i18n.yaml',
    'assets/repo-seed-first-run.png', 'LICENSE', 'NOTICE', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', '.gitignore', 'build.mjs', 'tsconfig.json', 'vitest.config.ts']) cpSync(join(seed, name), join(root, name))
  run('install independent workspace', 'pnpm', ['install', '--frozen-lockfile'])
  const projects = JSON.parse(run('independent checkout discovers one root package', 'pnpm', ['-r', 'list', '--depth', '-1', '--json']))
  assert.deepEqual(projects.map((pkg: { name: string; path: string }) => [pkg.name, pkg.path]), [['@belveth/repo-seed', root]])
  pnpm('build independent CLI', 'build')
  run('initialize independent Git database', 'git', ['init', '--quiet', '--initial-branch=main'])
  run('import retained migration archive', 'git', ['fetch', '--quiet', '--no-tags', seed, planningRevision])
  run('retain migration archive as an ancestor', 'git', ['reset', '--soft', planningRevision])
  run('set fixture author', 'git', ['config', 'user.name', 'Seed acceptance'])
  run('set fixture email', 'git', ['config', 'user.email', 'seed-acceptance@example.invalid'])
  run('stage independent seed', 'git', ['add', '.'])
  run('commit recovery baseline', 'git', ['commit', '--quiet', '-m', 'Independent seed baseline'])
  baselineRevision = run('identify independent baseline', 'git', ['rev-parse', 'HEAD']).trim()
  pnpm('baseline public aggregate', 'test:docs')
  pnpm('independent tool typecheck', 'lint')
  pnpm('independent CLI regression tests', 'test:tools')

  const en = '# Recovery example\n\nEnglish | [中文](workflow.zh.md)\n\n## Behavior\n\nEither language can lead an update.\n'
  const zh = '# 恢复示例\n\n[English](workflow.md) | 中文\n\n## 行为\n\n任一语言都可以先修改。\n'
  write('docs/acceptance/workflow.md', en)
  cli('missing counterpart rejected in a new directory', ['i18n', 'check', 'docs/acceptance/workflow.md'], 1, 'workflow')
  write('docs/acceptance/workflow.zh.md', zh)
  cli('confirm reviewed bilingual pair', ['i18n', 'confirm', 'docs/acceptance/workflow.md'])
  run('stage reviewed pair', 'git', ['add', 'docs/acceptance'])
  run('commit reviewed pair', 'git', ['commit', '--quiet', '-m', 'Confirm bilingual example'])
  run('clone committed source without local snapshot refs', 'git', ['clone', '--no-local', root, join(workspace, 'clone')])
  root = join(workspace, 'clone')
  assert.ok(!lstatSync(join(root, '.agents')).isSymbolicLink())
  assert.ok(!lstatSync(join(root, '.agents/notes')).isSymbolicLink())
  assert.ok(!lstatSync(join(root, '.agents/repo-seed-config.yml')).isSymbolicLink())
  const aliases = run('ordinary clone retains committed shared aliases', 'git', ['ls-tree', '-r', 'HEAD', '--', '.agents/references', '.agents/skills'])
  assert.ok(aliases.trim().split('\n').every(line => line.startsWith('120000 blob ')))
  assert.equal(realpathSync(join(root, '.agents/references/notes')), join(root, 'modules/notes/assets/references/notes'))
  assert.equal(realpathSync(join(root, '.agents/skills/seed-translate-docs')), join(root, 'modules/i18n/assets/skills/seed-translate-docs'))
  assert.ok(lstatSync(join(root, 'docs')).isDirectory())
  assert.ok(!lstatSync(join(root, 'docs')).isSymbolicLink())
  assert.ok(existsSync(join(root, 'scripts/maintenance/verify-capabilities.ts')))
  assert.ok(!existsSync(join(root, 'scripts/maintenance/verify-migration.ts')))
  assert.ok(!existsSync(join(root, 'migration')))
  assert.ok(existsSync(join(root, 'docs/records/source-import/README.md')))
  assert.ok(existsSync(join(root, 'docs/records/source-import/README.zh.md')))
  assert.ok(!existsSync(join(root, 'scripts/maintenance/tsconfig.json')))
  assert.ok(existsSync(join(root, 'tsconfig.json')))
  assert.ok(!existsSync(join(root, 'packages')))
  assert.ok(!existsSync(join(root, 'migration/scripts/verify-migration.ts')))
  assert.ok(!existsSync(join(root, 'packages/cli')))
  assert.ok(!existsSync(join(root, 'test')))
  assert.ok(existsSync(join(root, 'modules/i18n/tests/translation-pairing.spec.ts')))
  assert.ok(existsSync(join(root, 'modules/i18n/tests/test-fixture-cleanup.ts')))
  assert.ok(existsSync(join(root, 'modules/i18n/tests/snapshots/translation-prompt-v4/request-response.expected.json')))
  assert.ok(!existsSync(join(root, 'modules/i18n/src/translation-pairing.spec.ts')))
  assert.ok(!existsSync(join(root, 'modules/i18n/src/test-fixture-cleanup.ts')))
  assert.ok(!existsSync(join(root, 'modules/i18n/src/snapshots')))
  assert.ok(existsSync(join(root, 'modules/i18n/src/examples/translation-prompt/response.txt')))
  assert.ok(existsSync(join(root, 'modules/wiki/src/lint.ts')))
  assert.ok(!existsSync(join(root, 'src/wiki-lint.ts')))
  assert.ok(!existsSync(join(root, 'src/upstream/markdown/lint/okf-runner.ts')))
  assert.equal(run('clone does not inherit private snapshot refs', 'git', ['for-each-ref', '--format=%(refname)', 'refs/dsh/translation-pairing/snapshots']).trim(), '')
  run('install cloned workspace', 'pnpm', ['install', '--frozen-lockfile'])
  pnpm('build CLI in fresh clone', 'build')
  run('built clone exposes Repo Seed', process.execPath, ['dist/cli.js', '--help'], 0, 'Usage: repo-seed')
  run('built clone exposes init', process.execPath, ['dist/cli.js', 'init', '--help'], 0, '--dry-run')
  cli('fresh clone reads shared translation inputs', ['i18n', 'check-prompt'])
  cli('cached shared source pair is checked after clone', ['i18n', 'check', '--cached', 'modules/notes/assets/references/notes/README.md'])
  const sharedBeforeInit = original('modules/notes/assets/references/notes/README.md')
  cli('init cannot write through shared aliases', ['init'], 2, 'Symlink is not supported')
  assert.equal(original('modules/notes/assets/references/notes/README.md'), sharedBeforeInit)
  for (const revision of archiveRevisions) run(`retained archive survives an ordinary clone: ${revision}`, 'git', ['merge-base', '--is-ancestor', revision, 'HEAD'])
  const historicalTargets = new Set<string>()
  for (const file of markdownFiles(root)) {
    visitMarkdown(parseMarkdown(readFileSync(file.abs, 'utf8')), node => {
      if (node.type !== 'link' && node.type !== 'definition' && node.type !== 'image') return
      const target = resolve(dirname(file.abs), node.url.split(/[?#]/)[0])
      if (![join(root, 'docs/records/source-import/README.md'), join(root, 'docs/records/source-import/README.zh.md')].includes(target)) return
      const query = new URL(node.url, 'https://archive.invalid/').searchParams
      if (!query.has('ref') && !query.has('path')) return
      const revision = query.get('ref')
      const path = query.get('path')
      assert.ok(revision && archiveRevisions.includes(revision))
      assert.ok(path)
      const earlierEvidence = /^(migration\/(upstream|patches|records)(\/|$)|scripts\/maintenance\/verify-migration\.ts$)/.test(path)
      const retiredPlan = path.startsWith('docs/designs/') || path.startsWith('docs/records/source-import/designs/') || path.startsWith('.agents/notes/proposed/')
      assert.equal(revision, retiredPlan ? planningRevision : earlierEvidence ? evidenceRevision : archiveRevision)
      historicalTargets.add(`${revision}:${path}`)
    })
  }
  assert.ok(historicalTargets.size > 0)
  for (const target of historicalTargets) run(`historical link resolves: ${target}`, 'git', ['cat-file', '-e', target])
  for (const path of ['migration/upstream/AGENTS.md.txt', 'migration/patches/packages/cli/src/config.ts.patch', 'migration/records/legacy-cli-integration/acceptance.md']) {
    assert.ok(run(`read archived material: ${path}`, 'git', ['show', `${evidenceRevision}:${path}`]).length > 0)
  }
  for (const path of ['migration/files.json', 'migration/changes.md', 'migration/designs/completed/2026_09_15-01-第一批迁移内容与验收设计.md']) {
    assert.ok(run(`read archived ledger or design: ${path}`, 'git', ['show', `${archiveRevision}:${path}`]).length > 0)
  }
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
  cli('fresh clone source pair is recoverable', ['i18n', 'check', '--cached', 'docs/acceptance/workflow.md'])
  assert.ok(!existsSync(join(root, 'docs/i18n')), 'project documents must not alias delivered rules')
  assert.ok(existsSync(join(root, 'modules/i18n/assets/references/i18n/terminology.md')))
  const en2 = en.replace('Either language can lead an update.', 'Either language can lead an update; review the counterpart before confirmation.')
  const zh2 = zh.replace('任一语言都可以先修改。', '任一语言都可以先修改；确认前需要审查另一侧。')
  write('docs/acceptance/workflow.md', en2)
  pnpm('English-only drift rejected by aggregate', 'test:docs', [], 1, 'workflow')
  const brief = cli('recover committed English baseline', ['i18n', 'brief', 'docs/acceptance/workflow.md'])
  assert.ok(brief.includes('Either language can lead an update.'))
  assert.ok(brief.includes('review the counterpart'))
  write('docs/acceptance/workflow.zh.md', zh2)
  cli('confirm English-led update', ['i18n', 'confirm', 'docs/acceptance/workflow.md'])
  cli('English-led pair accepted', ['i18n', 'check', 'docs/acceptance/workflow.md'])

  const zh3 = zh2.replace('确认前需要审查另一侧。', '确认前需要审查另一侧，并保留未修改的正文。')
  const en3 = en2.replace('before confirmation.', 'before confirmation and preserve untouched prose.')
  write('docs/acceptance/workflow.zh.md', zh3)
  cli('Chinese-only drift rejected', ['i18n', 'check', 'docs/acceptance/workflow.zh.md'], 1, 'workflow')
  const zhBrief = cli('recover uncommitted Chinese confirmation', ['i18n', 'brief', 'docs/acceptance/workflow.zh.md'])
  assert.ok(zhBrief.includes('确认前需要审查另一侧'))
  assert.ok(zhBrief.includes('保留未修改'))
  write('docs/acceptance/workflow.md', en3)
  cli('confirm Chinese-led update', ['i18n', 'confirm', 'docs/acceptance/workflow.zh.md'])

  mutate('docs/acceptance/workflow.md', () => {
    write('docs/acceptance/workflow.md', en3 + '\n[Broken](missing.md)\n')
    pnpm('broken link rejected by aggregate', 'test:docs', [], 1, 'missing.md')
  })
  mutate('docs/acceptance/workflow.md', () => {
    write('docs/acceptance/workflow.md', en3 + '\nA paragraph split\nacross physical lines.\n')
    pnpm('hard wrap rejected by aggregate', 'test:docs', [], 1, 'hard-wrapped')
  })
  mutate('scripts/maintenance/README.md', () => {
    write('scripts/maintenance/README.md', original('scripts/maintenance/README.md') + '\n[Broken](missing-script-doc.md)\n')
    pnpm('nested script README broken link rejected by aggregate', 'test:docs', [], 1, 'missing-script-doc.md')
  })
  mutate('scripts/maintenance/README.md', () => {
    write('scripts/maintenance/README.md', original('scripts/maintenance/README.md') + '\nA script paragraph split\nacross physical lines.\n')
    pnpm('nested script README hard wrap rejected by aggregate', 'test:docs', [], 1, 'hard-wrapped')
  })
  mutate('AGENTS.md', () => {
    const before = original('AGENTS.md')
    const block = /<!-- repo-seed:entry:start -->[\s\S]*?<!-- repo-seed:entry:end -->\n/
    assert.match(before, block)
    write('AGENTS.md', before.replace(block, ''))
    pnpm('resource check rejects a missing generated entry', 'verify-resources', [], 1, 'current marked Repo Seed entry')
    write('AGENTS.md', before.replace(block, text => text.replace('## Repo Seed', '## Repo Seed example')))
    pnpm('resource check rejects a changed generated entry', 'verify-resources', [], 1, 'current marked Repo Seed entry')
  })
  const referenceAlias = join(root, '.agents/references/i18n')
  rmSync(referenceAlias)
  symlinkSync('../../modules/wiki/assets/pack', referenceAlias, 'dir')
  try {
    pnpm('daily resource check rejects a wrong shared alias', 'verify-resources', [], 1, 'Shared alias')
  } finally {
    rmSync(referenceAlias)
    symlinkSync('../../modules/i18n/assets/references/i18n', referenceAlias, 'dir')
  }
  const sharedGuide = 'modules/notes/assets/references/notes/README.md'
  mutate(sharedGuide, () => {
    write(sharedGuide, original(sharedGuide) + '\n[Broken](missing-shared-reference.md)\n')
    pnpm('shared source links are checked through the aggregate', 'test:docs', [], 1, 'missing-shared-reference.md')
  })
  mutate(sharedGuide, () => {
    write(sharedGuide, original(sharedGuide) + '\nUnconfirmed shared guidance.\n')
    cli('shared source pairing drift is rejected', ['i18n', 'check', sharedGuide], 1, 'out-of-sync')
  })
  const architecture = 'docs/architecture.md'
  mutate(architecture, () => {
    write(architecture, original(architecture) + '\n[Broken](missing-architecture.md)\n')
    pnpm('current architecture links scanned', 'test:docs', [], 1, 'missing-architecture.md')
  })
  mutate(architecture, () => {
    write(architecture, original(architecture) + '\nAn architecture paragraph\nsplit across lines.\n')
    pnpm('current architecture paragraphs scanned', 'test:docs', [], 1, 'hard-wrapped')
  })
  const engineeringRecord = 'docs/records/migration-retirement/acceptance.md'
  mutate(engineeringRecord, () => {
    write(engineeringRecord, original(engineeringRecord) + '\n[Broken](missing-engineering-record.md)\n')
    pnpm('engineering record links scanned', 'test:docs', [], 1, 'missing-engineering-record.md')
  })
  mutate(engineeringRecord, () => {
    write(engineeringRecord, original(engineeringRecord) + '\nA record paragraph\nsplit across lines.\n')
    pnpm('engineering record paragraphs scanned', 'test:docs', [], 1, 'hard-wrapped')
  })
  mutate('docs/acceptance/workflow.zh.md', () => {
    write('docs/acceptance/workflow.zh.md', zh3 + '\n### 多余章节\n')
    cli('structural mismatch rejected', ['i18n', 'check', 'docs/acceptance/workflow.md'], 1, 'workflow')
  })
  mutate('.agents/repo-seed-config.yml', () => {
    writeDocsConfig(root, { budgets: { 'AGENTS.md': 1 } })
    pnpm('budget overflow rejected by aggregate', 'test:docs', [], 1, 'exceeds')
  })
  mutate('.agents/skills/seed-translate-docs/agents/openai.yaml', () => {
    write('.agents/skills/seed-translate-docs/agents/openai.yaml', 'policy:\n  allow_implicit_invocation: true\n')
    pnpm('manual-only mismatch rejected by aggregate', 'test:docs', [], 1, 'manual-only')
    cli('canonical Skill scope retains invocation policy checking', ['lint', 'modules/i18n/assets/skills/seed-translate-docs'], 1, 'manual-only')
  })
  mutate('docs/acceptance/workflow.i18n.yaml', () => {
    write('docs/acceptance/workflow.i18n.yaml', original('docs/acceptance/workflow.i18n.yaml').replace(/workflow.md: [a-f0-9]{40}/, `workflow.md: ${'1'.repeat(40)}`))
    cli('missing recovery object fails loudly', ['i18n', 'brief', 'docs/acceptance/workflow.md'], 2, 'git cat-file')
  })
  write('docs/acceptance/workflow.md', en3 + '\n```sh\nprintf one\n```\n')
  write('docs/acceptance/workflow.zh.md', zh3 + '\n```sh\nprintf one\n```\n')
  cli('confirm shared code example', ['i18n', 'confirm', 'docs/acceptance/workflow.md'])
  write('docs/acceptance/workflow.md', original('docs/acceptance/workflow.md').replace('printf one', 'printf two'))
  const englishFence = original('docs/acceptance/workflow.md')
  const chineseFence = original('docs/acceptance/workflow.zh.md')
  const fenceRecord = original('docs/acceptance/workflow.i18n.yaml')
  cli('preview code-fence update', ['i18n', 'brief', 'docs/acceptance/workflow.md'])
  assert.equal(original('docs/acceptance/workflow.zh.md'), chineseFence)
  assert.equal(original('docs/acceptance/workflow.i18n.yaml'), fenceRecord)
  cli('apply code-fence-only update', ['i18n', 'brief', '--apply', 'docs/acceptance/workflow.md'])
  assert.equal(original('docs/acceptance/workflow.md'), englishFence)
  assert.equal(original('docs/acceptance/workflow.zh.md'), chineseFence.replace('printf one', 'printf two'))
  assert.equal(original('docs/acceptance/workflow.i18n.yaml'), fenceRecord)
  cli('mechanical update still needs review', ['i18n', 'check', 'docs/acceptance/workflow.md'], 1)
  cli('confirm mechanical update', ['i18n', 'confirm', 'docs/acceptance/workflow.md'])
  assert.notEqual(original('docs/acceptance/workflow.i18n.yaml'), fenceRecord)
  pnpm('restored aggregate passes', 'test:docs')
  complete = true
} finally {
  writeReport(join(seed, '.artifacts/workspace-acceptance.json'), { ...source, complete, baselineRevision, archiveRevisions, node: process.version, isolatedRoot: root, results })
  if (complete) rmSync(workspace, { recursive: true, force: true })
  else console.error(`Failed fixture retained for diagnosis: ${root}`)
}
