/** Exercise Notes through public commands in independent Git history and a fresh clone. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { packCli, installedCommand, materialFixture } from './package-install.ts'
import { gitBlobHash } from '../../src/notes/archived-agent-notes.ts'

const seed = resolve(import.meta.dirname, '../..')
const tarball = packCli()
const materials = materialFixture()
const toolPackage = { name: 'legacy-notes-host', private: true, type: 'module', devDependencies: { '@belveth/repo-seed': `file:${tarball}` }, scripts: {} as Record<string, string> }
const bilingual = process.env.LEGACY_NOTES_LANGUAGE !== 'en'
const workspace = mkdtempSync(join(tmpdir(), 'seed-notes-acceptance-'))
let root = join(workspace, 'origin')
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_DEFAULT_HASH: 'sha1', DSH_ARCHIVE_BASE_REF: 'HEAD' }
const results: { name: string; command: string; cwd: string; expectedExit: number; actualExit: number | null; output: string }[] = []
function run(name: string, exe: string, args: string[], expectedExit = 0, contains?: string): string {
  const result = spawnSync(exe, args, { cwd: root, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ name, command: [exe, ...args].join(' '), cwd: root, expectedExit, actualExit: result.status, output })
  assert.equal(result.status, expectedExit, `${name}\n${output}`)
  if (contains) assert.ok(output.includes(contains), `${name}: missing ${contains}\n${output}`)
  console.log(`PASS ${name}`)
  return output
}
const command = (name: string, cmd: string, args: string[] = [], code = 0, contains?: string): string => run(name, 'pnpm', ['run', cmd, ...args], code, contains)
const read = (path: string): string => readFileSync(join(root, path), 'utf8')
function write(path: string, body: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), body)
}
function mutate(path: string, body: () => void): void {
  const before = read(path)
  try { body() } finally { write(path, before) }
}
const suffixes = bilingual ? ['.md', '.zh.md', '.i18n.yaml'] : ['.md']
const bodies = bilingual ? ['.md', '.zh.md'] : ['.md']
function move(from: string, to: string): void {
  mkdirSync(dirname(join(root, to)), { recursive: true })
  for (const suffix of suffixes) renameSync(join(root, from + suffix), join(root, to + suffix))
}
function mechanicalRecord(stem: string): void {
  write(stem + '.i18n.yaml', ['.md', '.zh.md'].map(suffix => `${basename(stem)}${suffix}: ${gitBlobHash(Buffer.from(read(stem + suffix)))}`).join('\n') + '\n')
}
function commit(name: string): string {
  run(`stage ${name}`, 'git', ['add', '.'])
  run(`commit ${name}`, 'git', ['commit', '--quiet', '-m', name])
  return run(`identify ${name}`, 'git', ['rev-parse', 'HEAD']).trim()
}
function proposal(stem: string): void {
  const switcher = bilingual ? `English | [中文](${basename(stem)}.zh.md)\n\n` : ''
  write(stem + '.md', `# Agent Note: Fixture\n\nStatus: proposed\n\n${switcher}## Problem\n\nThe isolated fixture needs a repeatable choice.\n\n## Proposal\n\nUse a local fixture file.\n\n## Alternatives considered\n\n**External service:** rejected because the exercise must run independently.\n\n## Acceptance criteria\n\nThe local fixture can be checked.\n\n## Risks\n\nThe fixture does not represent product history.\n`)
  if (bilingual) write(stem + '.zh.md', `# Agent Note: 样例\n\nStatus: proposed\n\n[English](${basename(stem)}.md) | 中文\n\n## 问题\n\n隔离样例需要可重复的选择。\n\n## 提案\n\n使用本地样例文件。\n\n## 曾考虑的替代方案\n\n**外部服务：**演练必须独立运行，因此不采用。\n\n## 验收标准\n\n本地样例可以检查。\n\n## 风险\n\n样例不代表产品历史。\n`)
}
const archiveManifest = '.agents/notes/archived/manifest.json'
let complete = false
let baselineRevision = ''
try {
  mkdirSync(root)
  for (const name of ['.agents/config/docs/markdown-scope.manifest.json', '.agents/config/docs/doc-budgets.manifest.json', '.agents/skills/dsh-doc', '.agents/skills/dsh-prose-standard', '.agents/skills/dsh-trim-cot-leakage', '.agents/skills/dsh-archive-agent-notes', ...(bilingual ? ['.agents/config/i18n/translation-pairing.manifest.json', 'docs/i18n', '.agents/skills/dsh-translate-docs'] : [])]) {
    mkdirSync(dirname(join(root, name)), { recursive: true })
    cpSync(join(materials, name), join(root, name), { recursive: true })
  }
  for (const name of ['docs/AGENTS.md', 'docs/AGENTS.zh.md', 'docs/AGENTS.i18n.yaml', '.agents/notes/AGENTS.md', '.agents/notes/README.md', '.agents/notes/README.zh.md', '.agents/notes/README.i18n.yaml', '.agents/notes/implemented/AGENTS.md', '.agents/notes/archived/AGENTS.md', 'LICENSE', 'NOTICE']) {
    mkdirSync(dirname(join(root, name)), { recursive: true })
    cpSync(join(materials, name), join(root, name))
  }
  write('AGENTS.md', `# Notes fixture rules\n\nUse [documentation rules](docs/AGENTS.md) and [Notes](.agents/notes/README.md). ${bilingual ? 'Use [i18n](docs/i18n/README.md) for the configured active Notes scope.' : 'Maintain active Notes in English only.'} Run the documentation aggregate and tool checks from [package.json](package.json).\n`)
  write('README.md', '# Notes fixture\n\nUse [project rules](AGENTS.md). This is isolated lifecycle evidence.\n')
  write('.gitignore', 'node_modules/\n.artifacts/\n')
  write(archiveManifest, '{"version":1,"files":{}}\n')
  write('.agents/config/docs/markdown-scope.manifest.json', JSON.stringify({ include: ['README.md', 'AGENTS.md', 'docs/**/*.md', 'scripts/**/*.md', '.agents/**/*.md'], ignore: ['.agents/notes/archived/**/*.md'] }) + '\n')
  if (bilingual) write('.agents/config/i18n/translation-pairing.manifest.json', JSON.stringify({ include: ['.agents/notes/proposed/**/*.md', '.agents/notes/implemented/**/*.md', '.agents/notes/rejected/**/*.md'], ignore: ['.agents/notes/archived/**/*.md'], excluded: ['.agents/notes/AGENTS.md', '.agents/notes/implemented/AGENTS.md'] }) + '\n')
  const checks = ['verify-md-links', 'verify-md-wrap', 'verify-doc-budgets', 'verify-skill-invocation-metadata', ...(bilingual ? ['verify-translation-pairing', 'verify-translation-prompt'] : []), 'verify-agent-note-classification', 'verify-agent-note-format', 'verify-archived-agent-notes']
  toolPackage.scripts = Object.fromEntries([...checks, ...(bilingual ? ['gen-translation-brief'] : [])].map(name => [name, installedCommand(name)]))
  toolPackage.scripts['test:docs'] = 'repo-seed lint' + (bilingual ? ' && repo-seed i18n check-prompt' : '')
  write('.agents/config/config.yml', JSON.stringify({ checks: ['docs', 'notes', ...(bilingual ? ['i18n'] : [])] }) + '\n')
  write('package.json', JSON.stringify(toolPackage, null, 2) + '\n')
  run('install packed legacy', 'pnpm', ['install', '--offline'])
  run('initialize own Git database', 'git', ['init', '--quiet', '--initial-branch=main'])
  run('set author', 'git', ['config', 'user.name', 'Notes acceptance'])
  run('set email', 'git', ['config', 'user.email', 'notes@example.invalid'])
  baselineRevision = commit('seed snapshot')
  const origin = root
  run('clone committed seed without empty directories', 'git', ['clone', '--quiet', '--no-local', origin, join(workspace, 'clone')])
  root = join(workspace, 'clone')
  run('install locked package in fresh clone', 'pnpm', ['install', '--offline', '--frozen-lockfile'])
  run('set clone author', 'git', ['config', 'user.name', 'Notes acceptance'])
  run('set clone email', 'git', ['config', 'user.email', 'notes@example.invalid'])
  assert.ok(!existsSync(join(root, '.agents/notes/archived/feature')))
  if (!bilingual) {
    assert.ok(!existsSync(join(root, 'scripts/i18n')))
    assert.ok(!existsSync(join(root, 'docs/i18n')))
  }
  command('fresh clone aggregate', 'test:docs')
  command('empty archive append is valid', 'verify-archived-agent-notes', ['--write'])
  rmSync(join(root, archiveManifest))
  const noManifest = commit('before archive adoption')
  write(archiveManifest, '{"version":1,"files":{}}\n')
  env.DSH_ARCHIVE_BASE_REF = noManifest
  command('valid baseline without manifest', 'verify-archived-agent-notes')
  commit('adopt empty archive')
  env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  for (const ref of ['', '0'.repeat(40), 'missing-baseline']) {
    env.DSH_ARCHIVE_BASE_REF = ref
    command(`invalid baseline rejected ${JSON.stringify(ref)}`, 'verify-archived-agent-notes', [], 2, 'cannot read baseline')
  }
  env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  const proposed = '.agents/notes/proposed/process/2026-09-15-fixture'
  const implemented = proposed.replace('/proposed/', '/implemented/')
  const archived = proposed.replace('/proposed/', '/archived/')
  proposal(proposed)
  if (bilingual) {
    command('new proposal missing record rejected', 'verify-translation-pairing', [proposed + '.md'], 1)
    command('confirm proposal', 'verify-translation-pairing', ['--write', proposed + '.md'])
  }
  command('proposal aggregate', 'test:docs')
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('repeatable choice.', 'repeatable choice with review.'))
    if (bilingual) {
      command('one-sided note drift rejected', 'verify-translation-pairing', [proposed + '.md'], 1)
      command('recover confirmed note', 'gen-translation-brief', [proposed + '.md'], 0, 'repeatable choice.')
    } else command('English-only proposal maintenance accepted', 'test:docs')
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('Status: proposed', 'Status: implemented'))
    command('status folder mismatch rejected', 'verify-agent-note-format', [], 1, 'status grammar')
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('## Alternatives considered', '## Other'))
    command('missing alternatives rejected', 'verify-agent-note-format', [], 1, 'Alternatives considered')
  })
  const oldProposal = proposed.replace('2026-09-15', '2020-01-01')
  move(proposed, oldProposal)
  command('old date with complete format accepted', 'verify-agent-note-format')
  mutate(oldProposal + '.md', () => {
    write(oldProposal + '.md', read(oldProposal + '.md').replace('## Alternatives considered', '<!-- agent-note-format: alternatives-not-recorded (pre-format Agent Note) -->'))
    command('old date does not waive alternatives', 'verify-agent-note-format', [], 1, 'missing `## Alternatives considered`')
  })
  mutate(oldProposal + '.md', () => {
    write(oldProposal + '.md', read(oldProposal + '.md') + '\nHistorical evidence quotes `XXX: legacy ADR/RFC body format`; this is not a format exemption.\n')
    command('historical marker text does not change valid format', 'verify-agent-note-format')
  })
  move(oldProposal, proposed)
  for (const folder of ['docs/rfc', 'docs/rfcs']) write(folder + '/existing.md', '# Existing project decision\n')
  command('project RFC directories coexist with Notes', 'verify-agent-note-classification')
  write('.agents/notes/proposed/unknown/2026-09-15-bad.md', '# Invalid\n')
  command('unknown active class rejected', 'verify-agent-note-classification', [], 1, 'unknown class')
  rmSync(join(root, '.agents/notes/proposed/unknown'), { recursive: true })
  for (const folder of ['docs/rfc', 'docs/rfcs']) rmSync(join(root, folder), { recursive: true })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md') + '\n[Broken](missing.md)\n')
    command('active note links scanned', 'test:docs', [], 1, 'missing.md')
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md') + '\nHard wrapped\nparagraph.\n')
    command('active note paragraphs scanned', 'test:docs', [], 1, 'hard-wrapped')
  })
  move(proposed, archived)
  command('proposal cannot be archived', 'verify-archived-agent-notes', ['--write'], 1, 'Status: implemented')
  move(archived, proposed)
  const rejected = '.agents/notes/rejected/process/2026-09-15-rejected'
  const rejectionProposal = rejected.replace('/rejected/', '/proposed/')
  proposal(rejectionProposal)
  if (bilingual) command('confirm second proposal', 'verify-translation-pairing', ['--write', rejectionProposal + '.md'])
  move(rejectionProposal, rejected)
  for (const suffix of bodies) write(rejected + suffix, read(rejected + suffix).replace('Status: proposed', 'Status: rejected — duplicate fixture'))
  if (bilingual) command('confirm rejected proposal', 'verify-translation-pairing', ['--write', rejected + '.md'])
  command('rejected proposal valid', 'verify-agent-note-format')
  for (const suffix of suffixes) rmSync(join(root, rejected + suffix))
  command(bilingual ? 'obsolete rejected triplet removed' : 'obsolete rejected English note removed', 'test:docs')
  move(proposed, implemented)
  for (const suffix of bodies) {
    let body = read(implemented + suffix).replace('Status: proposed', 'Status: implemented')
    body = body.replace('## Proposal', '## Decision').replace('## Acceptance criteria', '## Consequences').replace('## Risks', '## Testing')
      .replace('## 提案', '## 决定').replace('## 验收标准', '## 后果').replace('## 风险', '## 测试')
      .replace('Use a local fixture file.', 'The exercise uses a local fixture file.').replace('使用本地样例文件。', '演练使用本地样例文件。')
    write(implemented + suffix, body)
  }
  if (bilingual) command('confirm implemented decision', 'verify-translation-pairing', ['--write', implemented + '.md'])
  command('implemented aggregate', 'test:docs')
  commit('implemented fixture')
  // This link becomes historical; only archive metadata changes after this point.
  for (const suffix of bodies) write(implemented + suffix, read(implemented + suffix) + '\n[Historical](historical-target.md)\n\nHistorical prose\nwith a hard wrap.\n')
  const beforeArchive = new Map(bodies.map(suffix => [suffix, read(implemented + suffix)]))
  move(implemented, archived)
  for (const suffix of bodies) {
    write(archived + suffix, read(archived + suffix).replace('Status: implemented\n', 'Status: implemented\nArchived: 2026-09-15\n'))
    assert.equal(read(archived + suffix).replace('Archived: 2026-09-15\n', ''), beforeArchive.get(suffix))
  }
  if (bilingual) mechanicalRecord(archived)
  command('unsealed archive rejected', 'verify-archived-agent-notes', [], 1, 'not sealed')
  command(bilingual ? 'seal complete triplet' : 'seal English-only lifecycle archive', 'verify-archived-agent-notes', ['--write'])
  command('frozen outgoing links and wrap skipped', 'test:docs')
  const sealed = commit('sealed fixture')
  const guide = '.agents/notes/README.md'
  mutate(guide, () => {
    write(guide, read(guide) + '\n[History](../../' + archived + '.md)\n')
    command('active link into archive resolves', 'verify-md-links')
    write(guide, read(guide).replace(archived + '.md', archived + '.md#missing-anchor'))
    command('invalid inbound archive anchor rejected', 'verify-md-links', [], 1, 'missing-anchor')
  })
  mutate(archived + '.md', () => {
    write(archived + '.md', read(archived + '.md') + '\nChanged\n')
    command('frozen body edit rejected', 'verify-archived-agent-notes', [], 1, 'sealed content hash changed')
    command('write cannot repair changed seal', 'verify-archived-agent-notes', ['--write'], 1, 'sealed content hash changed')
  })
  const deletionPath = archived + (bilingual ? '.zh.md' : '.md')
  const side = read(deletionPath)
  rmSync(join(root, deletionPath))
  command('frozen deletion rejected', 'verify-archived-agent-notes', [], 1, 'sealed artifact is missing')
  write(deletionPath, side)
  move(archived, archived.replace('/process/', '/testing/'))
  command('frozen move rejected', 'verify-archived-agent-notes', [], 1, 'sealed artifact is missing')
  move(archived.replace('/process/', '/testing/'), archived)
  write('.agents/notes/archived/unknown/file.md', '# Invalid\n')
  command('nonempty unknown archive class rejected', 'verify-archived-agent-notes', [], 1, 'unknown Agent Note kind')
  rmSync(join(root, '.agents/notes/archived/unknown'), { recursive: true })
  const monolingualArchive = archived.replace('fixture', 'english-only')
  write(monolingualArchive + '.md', read(archived + '.md').replace(`English | [中文](${basename(archived)}.zh.md)\n\n`, ''))
  command(bilingual ? 'seal English-only archive beside frozen bilingual history' : 'append English-only archive', 'verify-archived-agent-notes', ['--write'])
  command(bilingual ? 'mixed archive aggregate' : 'English-only archives aggregate', 'test:docs')
  const mixedManifest = read(archiveManifest)
  const incompleteArchive = archived.replace('fixture', 'incomplete')
  for (const parts of [['.md', '.zh.md'], ['.md', '.i18n.yaml'], ['.zh.md', '.i18n.yaml'], ['.zh.md'], ['.i18n.yaml']]) {
    for (const suffix of parts) write(incompleteArchive + suffix, (bilingual || suffix === '.md' ? read(archived + suffix) : '').replaceAll('2026-09-15-fixture', '2026-09-15-incomplete'))
    command(`partial archive rejected ${parts.join(',')}`, 'verify-archived-agent-notes', ['--write'], 1, 'incomplete archived triplet')
    assert.equal(read(archiveManifest), mixedManifest, 'rejected partial archive must not change the manifest')
    for (const suffix of parts) rmSync(join(root, incompleteArchive + suffix))
  }
  const secondArchive = archived.replace('fixture', 'second')
  for (const suffix of suffixes) write(secondArchive + suffix, read(archived + suffix).replaceAll('2026-09-15-fixture', '2026-09-15-second'))
  if (bilingual) mechanicalRecord(secondArchive)
  command('append another archive', 'verify-archived-agent-notes', ['--write'])
  const appended = JSON.parse(read(archiveManifest)) as { files: Record<string, string> }
  const originalSeals = JSON.parse(run('read sealed manifest', 'git', ['show', `${sealed}:${archiveManifest}`])) as { files: Record<string, string> }
  for (const [path, hash] of Object.entries(originalSeals.files)) assert.equal(appended.files[path], hash)
  command('valid second seal', 'verify-archived-agent-notes')
  const cleanManifest = read(archiveManifest)
  const cleanBody = read(archived + '.md')
  const cleanArtifacts = new Map(suffixes.map(suffix => [suffix, read(archived + suffix)]))
  if (bilingual) {
    const downgraded = JSON.parse(cleanManifest) as { files: Record<string, string> }
    for (const suffix of ['.zh.md', '.i18n.yaml']) {
      rmSync(join(root, archived + suffix))
      delete downgraded.files['process/' + basename(archived) + suffix]
    }
    write(archiveManifest, JSON.stringify(downgraded, null, 2) + '\n')
    command('frozen bilingual downgrade rejected locally', 'verify-archived-agent-notes', [], 1, 'sealed manifest entry is missing')
    command('write rejects frozen bilingual downgrade', 'verify-archived-agent-notes', ['--write'], 1, 'sealed manifest entry is missing')
    commit('deleted frozen translations for CI simulation')
    env.DSH_ARCHIVE_BASE_REF = sealed
    command('trusted base catches committed bilingual downgrade', 'verify-archived-agent-notes', [], 1, 'sealed manifest entry is missing')
    for (const [suffix, content] of cleanArtifacts) write(archived + suffix, content)
    write(archiveManifest, cleanManifest)
    command('restored mixed archives against trusted baseline', 'test:docs')
    commit('restored frozen translations')
    env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  }
  write(archived + '.md', cleanBody.replace('The isolated fixture', 'The tampered fixture'))
  if (bilingual) mechanicalRecord(archived)
  const forged = JSON.parse(cleanManifest) as { files: Record<string, string> }
  for (const suffix of suffixes) forged.files['process/' + basename(archived) + suffix] = 'sha256:' + createHash('sha256').update(read(archived + suffix)).digest('hex')
  write(archiveManifest, JSON.stringify(forged, null, 2) + '\n')
  command('body plus manifest forgery rejected locally', 'verify-archived-agent-notes', [], 1, 'sealed manifest hash changed')
  command('write rejects forged manifest', 'verify-archived-agent-notes', ['--write'], 1, 'sealed manifest hash changed')
  commit('forged fixture for CI simulation')
  env.DSH_ARCHIVE_BASE_REF = sealed
  command('PR base catches committed forgery', 'verify-archived-agent-notes', [], 1, 'sealed manifest hash changed')
  write('event-marker.txt', 'second commit in push\n')
  commit('second push commit')
  command('push-before catches multi-commit forgery', 'verify-archived-agent-notes', [], 1, 'sealed manifest hash changed')
  for (const [suffix, content] of cleanArtifacts) write(archived + suffix, content)
  write(archiveManifest, cleanManifest)
  command('restored aggregate against trusted baseline', 'test:docs')
  if (!bilingual) console.log('PASS English-only Notes lifecycle acceptance completed')
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, `.artifacts/notes-acceptance${bilingual ? '' : '-en'}.json`), JSON.stringify({ complete, bilingual, baselineRevision, toolHash: createHash('sha256').update(readFileSync(import.meta.filename)).digest('hex'), node: process.version, workspace, results }, null, 2) + '\n')
  if (complete) rmSync(workspace, { recursive: true })
  else console.error(`Failed Notes fixture retained: ${workspace}`)
}
