import { reportContext, writeReport } from '../report.ts'
import { readHostConfig, writeDocsConfig, writeHostConfig, removeConfigSection } from '../../helpers/config.ts';
/** Exercise Notes through public commands in independent Git history and a fresh clone. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import { packCli, materialFixture } from './package-install.ts'
import { gitBlobHash } from '../../../modules/workspace/src/git.ts'

const seed = resolve(import.meta.dirname, '../../..')
const source = reportContext(seed)
const bilingual = process.env.LEGACY_NOTES_LANGUAGE !== 'en'
const docsScript = bilingual ? 'repo-seed lint && repo-seed i18n check-prompt' : 'repo-seed lint'
const workspace = mkdtempSync(join(tmpdir(), 'seed-notes-acceptance-'))
let root = join(workspace, 'origin')
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_DEFAULT_HASH: 'sha1', DSH_ARCHIVE_BASE_REF: 'HEAD' }
const results: { name: string; command: string; cwd: string; expectedExit: number; actualExit: number | null; output: string }[] = []
function run(name: string, exe: string, args: string[], expectedExit = 0, contains?: string, environment: NodeJS.ProcessEnv = env): string {
  const result = spawnSync(exe, args, { cwd: root, env: environment, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ name, command: [exe, ...args].join(' '), cwd: root, expectedExit, actualExit: result.status, output })
  assert.equal(result.status, expectedExit, `${name}\n${output}`)
  if (contains) assert.ok(output.includes(contains), `${name}: missing ${contains}\n${output}`)
  console.log(`PASS ${name}`)
  return output
}
function aggregate(name: string, code = 0, contains?: string): string {
  const PATH = [join(root, 'node_modules/.bin'), process.env.PATH].join(delimiter)
  return run(name, 'sh', ['-c', docsScript], code, contains, { ...env, PATH })
}
const cli = (name: string, args: string[], code = 0, contains?: string): string => run(name, join(root, 'node_modules/.bin/repo-seed'), args, code, contains)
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
  write(stem + '.md', `---\ntype: Decision\ntitle: Fixture\ndecision_status: proposed\n---\n\n${switcher}## Problem\n\nThe isolated fixture needs a repeatable choice.\n\n## Proposal\n\nUse a local fixture file.\n\n## Alternatives considered\n\n**External service:** rejected because the exercise must run independently.\n\n## Acceptance criteria\n\nThe local fixture can be checked.\n\n## Risks\n\nThe fixture does not represent product history.\n`)
  if (bilingual) write(stem + '.zh.md', `---\ntype: Decision\ntitle: 样例\ndecision_status: proposed\n---\n\n[English](${basename(stem)}.md) | 中文\n\n## 问题\n\n隔离样例需要可重复的选择。\n\n## 提案\n\n使用本地样例文件。\n\n## 曾考虑的替代方案\n\n**外部服务：**演练必须独立运行，因此不采用。\n\n## 验收标准\n\n本地样例可以检查。\n\n## 风险\n\n样例不代表产品历史。\n`)
}
const archiveManifest = '.agents/notes/archived/manifest.json'
let complete = false
let baselineRevision = ''
try {
  const tarball = packCli(join(workspace, 'package'))
  const materials = materialFixture(join(workspace, 'materials'), ['docs', 'notes', 'i18n'])
  const toolPackage = { name: 'legacy-notes-host', private: true, type: 'module', devDependencies: { '@belveth/repo-seed': `file:${tarball}` }, scripts: {} as Record<string, string> }
  mkdirSync(root)
  for (const name of ['.agents/repo-seed-config.yml', '.agents/skills/seed-maintain-docs', '.agents/skills/seed-write-prose', '.agents/skills/seed-trim-reasoning', '.agents/skills/seed-notes-archive', '.agents/references/notes', '.agents/references/i18n', '.agents/skills/seed-translate-docs']) {
    mkdirSync(dirname(join(root, name)), { recursive: true })
    cpSync(join(materials, name), join(root, name), { recursive: true })
  }
  for (const name of ['.agents/references/documentation-standard.md', '.agents/references/documentation-standard.zh.md', '.agents/references/documentation-standard.i18n.yaml', '.agents/references/okf.md', '.agents/notes/AGENTS.md', '.agents/notes/implemented/AGENTS.md', '.agents/notes/archived/AGENTS.md', 'LICENSE', 'NOTICE']) {
    mkdirSync(dirname(join(root, name)), { recursive: true })
    cpSync(join(materials, name), join(root, name))
  }
  write('AGENTS.md', `# Notes fixture rules\n\nUse [documentation rules](.agents/references/documentation-standard.md) and [Notes](.agents/references/notes/README.md). ${bilingual ? 'Use [i18n](.agents/references/i18n/maintenance.md) for the configured active Notes scope.' : 'Maintain active Notes in English only.'} Run the documentation aggregate and tool checks from [package.json](package.json).\n`)
  write('README.md', '# Notes fixture\n\nUse [project rules](AGENTS.md). This is isolated lifecycle evidence.\n')
  write('.gitignore', 'node_modules/\n.artifacts/\n')
  write(archiveManifest, '{"version":1,"files":{}}\n')
  writeDocsConfig(root, { include: ['README.md', 'AGENTS.md', 'docs/**/*.md', 'scripts/**/*.md', '.agents/**/*.md'], ignore: ['.agents/notes/archived/**/*.md'] })
  if (bilingual) writeHostConfig(root, { i18n: { include: ['.agents/notes/proposed/**/*.md', '.agents/notes/implemented/**/*.md', '.agents/notes/rejected/**/*.md'], ignore: ['.agents/notes/archived/**/*.md'], excluded: ['.agents/notes/AGENTS.md', '.agents/notes/implemented/AGENTS.md'] } })
  toolPackage.scripts['test:docs'] = docsScript
  writeHostConfig(root, { checks: ['docs', 'notes', ...(bilingual ? ['i18n'] : [])] })
  if (!bilingual) removeConfigSection(root, 'i18n')
  write('package.json', JSON.stringify(toolPackage, null, 2) + '\n')
  run('install packed legacy', 'pnpm', ['install', '--prefer-offline'])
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
  run('fresh clone aggregate', 'pnpm', ['run', 'test:docs'])
  cli('empty archive append is valid', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF])
  rmSync(join(root, archiveManifest))
  const noManifest = commit('before archive adoption')
  write(archiveManifest, '{"version":1,"files":{}}\n')
  env.DSH_ARCHIVE_BASE_REF = noManifest
  cli('valid baseline without manifest', ['lint'])
  commit('adopt empty archive')
  env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  for (const ref of ['', '0'.repeat(40), 'missing-baseline']) {
    env.DSH_ARCHIVE_BASE_REF = ref
    cli(`invalid baseline rejected ${JSON.stringify(ref)}`, ['lint'], 2, 'cannot read baseline')
  }
  env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  const proposed = '.agents/notes/proposed/process/2026-09-15-fixture'
  const implemented = proposed.replace('/proposed/', '/implemented/')
  const archived = proposed.replace('/proposed/', '/archived/')
  proposal(proposed)
  if (bilingual) {
    cli('new proposal missing record rejected', ['i18n', 'check', proposed + '.md'], 1)
    cli('confirm proposal', ['i18n', 'confirm', proposed + '.md'])
  }
  aggregate('proposal aggregate')
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('repeatable choice.', 'repeatable choice with review.'))
    if (bilingual) {
      cli('one-sided note drift rejected', ['i18n', 'check', proposed + '.md'], 1)
      cli('recover confirmed note', ['i18n', 'brief', proposed + '.md'], 0, 'repeatable choice.')
    } else aggregate('English-only proposal maintenance accepted')
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('decision_status: proposed', 'decision_status: implemented'))
    const result = JSON.parse(cli('status folder mismatch rejected', ['lint', '--json'], 1))
    assert.ok(result.diagnostics.some((item: { source: string; code: string }) => item.source === 'note-format' && item.code === 'invalid-status'))
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md').replace('## Alternatives considered', '## Other'))
    const result = JSON.parse(cli('missing alternatives rejected', ['lint', '--json'], 1))
    assert.ok(result.diagnostics.some((item: { source: string; code: string }) => item.source === 'note-format' && item.code === 'missing-section'))
  })
  for (const folder of ['docs/rfc', 'docs/rfcs']) write(folder + '/existing.md', '# Existing project decision\n')
  cli('project RFC directories coexist with Notes', ['lint'])
  write('.agents/notes/proposed/unknown/2026-09-15-bad.md', '# Invalid\n')
  cli('unknown active class rejected', ['lint'], 1, 'unknown class')
  rmSync(join(root, '.agents/notes/proposed/unknown'), { recursive: true })
  for (const folder of ['docs/rfc', 'docs/rfcs']) rmSync(join(root, folder), { recursive: true })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md') + '\n[Broken](missing.md)\n')
    aggregate('active note links scanned', 1, 'missing.md')
  })
  mutate(proposed + '.md', () => {
    write(proposed + '.md', read(proposed + '.md') + '\nHard wrapped\nparagraph.\n')
    aggregate('active note paragraphs scanned', 1, 'hard-wrapped')
  })
  move(proposed, archived)
  cli('proposal cannot be archived', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF], 1, 'decision_status')
  move(archived, proposed)
  const rejected = '.agents/notes/rejected/process/2026-09-15-rejected'
  const rejectionProposal = rejected.replace('/rejected/', '/proposed/')
  proposal(rejectionProposal)
  if (bilingual) cli('confirm second proposal', ['i18n', 'confirm', rejectionProposal + '.md'])
  move(rejectionProposal, rejected)
  for (const suffix of bodies) write(rejected + suffix, read(rejected + suffix).replace('decision_status: proposed', 'decision_status: rejected\nrejection_reason: duplicate fixture'))
  if (bilingual) cli('confirm rejected proposal', ['i18n', 'confirm', rejected + '.md'])
  cli('rejected proposal valid', ['lint'])
  for (const suffix of suffixes) rmSync(join(root, rejected + suffix))
  aggregate(bilingual ? 'obsolete rejected triplet removed' : 'obsolete rejected English note removed')
  move(proposed, implemented)
  for (const suffix of bodies) {
    let body = read(implemented + suffix).replace('decision_status: proposed', 'decision_status: implemented')
    body = body.replace('## Proposal', '## Decision').replace('## Acceptance criteria', '## Consequences').replace('## Risks', '## Testing')
      .replace('## 提案', '## 决定').replace('## 验收标准', '## 后果').replace('## 风险', '## 测试')
      .replace('Use a local fixture file.', 'The exercise uses a local fixture file.').replace('使用本地样例文件。', '演练使用本地样例文件。')
    write(implemented + suffix, body)
  }
  if (bilingual) cli('confirm implemented decision', ['i18n', 'confirm', implemented + '.md'])
  aggregate('implemented aggregate')
  commit('implemented fixture')
  // This link becomes historical; only archive metadata changes after this point.
  for (const suffix of bodies) write(implemented + suffix, read(implemented + suffix) + '\n[Historical](historical-target.md)\n\nHistorical prose\nwith a hard wrap.\n')
  const beforeArchive = new Map(bodies.map(suffix => [suffix, read(implemented + suffix)]))
  move(implemented, archived)
  for (const suffix of bodies) {
    write(archived + suffix, read(archived + suffix).replace('decision_status: implemented\n', 'decision_status: implemented\narchive_date: 2026-09-15\n'))
    assert.equal(read(archived + suffix).replace('archive_date: 2026-09-15\n', ''), beforeArchive.get(suffix))
  }
  if (bilingual) mechanicalRecord(archived)
  cli('unsealed archive rejected', ['lint'], 1, 'not sealed')
  cli(bilingual ? 'seal complete triplet' : 'seal English-only lifecycle archive', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF])
  aggregate('frozen outgoing links and wrap skipped')
  const sealed = commit('sealed fixture')
  const guide = '.agents/references/notes/README.md'
  mutate(guide, () => {
    write(guide, read(guide) + '\n[History](../../../' + archived + '.md)\n')
    cli('active link into archive resolves', ['lint'])
    write(guide, read(guide).replace(archived + '.md', archived + '.md#missing-anchor'))
    cli('invalid inbound archive anchor rejected', ['lint'], 1, 'missing-anchor')
  })
  mutate(archived + '.md', () => {
    write(archived + '.md', read(archived + '.md') + '\nChanged\n')
    cli('frozen body edit rejected', ['lint'], 1, 'sealed content hash changed')
    cli('write cannot repair changed seal', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF], 1, 'sealed content hash changed')
  })
  const deletionPath = archived + (bilingual ? '.zh.md' : '.md')
  const side = read(deletionPath)
  rmSync(join(root, deletionPath))
  cli('frozen deletion rejected', ['lint'], 1, 'sealed artifact is missing')
  write(deletionPath, side)
  move(archived, archived.replace('/process/', '/testing/'))
  cli('frozen move rejected', ['lint'], 1, 'sealed artifact is missing')
  move(archived.replace('/process/', '/testing/'), archived)
  write('.agents/notes/archived/unknown/file.md', '# Invalid\n')
  cli('nonempty unknown archive class rejected', ['lint'], 1, 'unknown Agent Note kind')
  rmSync(join(root, '.agents/notes/archived/unknown'), { recursive: true })
  const monolingualArchive = archived.replace('fixture', 'english-only')
  write(monolingualArchive + '.md', read(archived + '.md').replace(`English | [中文](${basename(archived)}.zh.md)\n\n`, ''))
  if (bilingual) {
    const config = readHostConfig(root)
    writeHostConfig(root, { i18n: { ...config.i18n, ignore: [...config.i18n.ignore, monolingualArchive.replace('/archived/', '/implemented/') + '.md'] } })
  }
  cli(bilingual ? 'seal English-only archive beside frozen bilingual history' : 'append English-only archive', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF])
  aggregate(bilingual ? 'mixed archive aggregate' : 'English-only archives aggregate')
  const mixedManifest = read(archiveManifest)
  const incompleteArchive = archived.replace('fixture', 'incomplete')
  for (const parts of [['.md', '.zh.md'], ['.md', '.i18n.yaml'], ['.zh.md', '.i18n.yaml'], ['.zh.md'], ['.i18n.yaml']]) {
    for (const suffix of parts) write(incompleteArchive + suffix, (bilingual || suffix === '.md' ? read(archived + suffix) : '').replaceAll('2026-09-15-fixture', '2026-09-15-incomplete'))
    const opaque = !bilingual && parts.includes('.md')
    cli(`${opaque ? 'opaque attachments accepted' : 'partial archive rejected'} ${parts.join(',')}`, ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF], opaque ? 0 : 1, opaque ? undefined : parts.includes('.md') ? 'incomplete pair' : 'missing primary record')
    if (opaque) write(archiveManifest, mixedManifest)
    else assert.equal(read(archiveManifest), mixedManifest, 'rejected partial archive must not change the manifest')
    for (const suffix of parts) rmSync(join(root, incompleteArchive + suffix))
  }
  const secondArchive = archived.replace('fixture', 'second')
  for (const suffix of suffixes) write(secondArchive + suffix, read(archived + suffix).replaceAll('2026-09-15-fixture', '2026-09-15-second'))
  if (bilingual) mechanicalRecord(secondArchive)
  cli('append another archive', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF])
  const appended = JSON.parse(read(archiveManifest)) as { files: Record<string, string> }
  const originalSeals = JSON.parse(run('read sealed manifest', 'git', ['show', `${sealed}:${archiveManifest}`])) as { files: Record<string, string> }
  for (const [path, hash] of Object.entries(originalSeals.files)) assert.equal(appended.files[path], hash)
  cli('valid second seal', ['lint'])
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
    cli('frozen bilingual downgrade rejected locally', ['lint'], 1, 'sealed manifest entry is missing')
    cli('write rejects frozen bilingual downgrade', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF], 1, 'sealed manifest entry is missing')
    commit('deleted frozen translations for CI simulation')
    env.DSH_ARCHIVE_BASE_REF = sealed
    cli('trusted base catches committed bilingual downgrade', ['lint'], 1, 'sealed manifest entry is missing')
    for (const [suffix, content] of cleanArtifacts) write(archived + suffix, content)
    write(archiveManifest, cleanManifest)
    aggregate('restored mixed archives against trusted baseline')
    commit('restored frozen translations')
    env.DSH_ARCHIVE_BASE_REF = 'HEAD'
  }
  write(archived + '.md', cleanBody.replace('The isolated fixture', 'The tampered fixture'))
  if (bilingual) mechanicalRecord(archived)
  const forged = JSON.parse(cleanManifest) as { files: Record<string, string> }
  for (const suffix of suffixes) forged.files['process/' + basename(archived) + suffix] = 'sha256:' + createHash('sha256').update(read(archived + suffix)).digest('hex')
  write(archiveManifest, JSON.stringify(forged, null, 2) + '\n')
  cli('body plus manifest forgery rejected locally', ['lint'], 1, 'sealed manifest hash changed')
  cli('write rejects forged manifest', ['notes', 'seal', '--base', env.DSH_ARCHIVE_BASE_REF], 1, 'sealed manifest hash changed')
  commit('forged fixture for CI simulation')
  env.DSH_ARCHIVE_BASE_REF = sealed
  cli('PR base catches committed forgery', ['lint'], 1, 'sealed manifest hash changed')
  write('event-marker.txt', 'second commit in push\n')
  commit('second push commit')
  cli('push-before catches multi-commit forgery', ['lint'], 1, 'sealed manifest hash changed')
  for (const [suffix, content] of cleanArtifacts) write(archived + suffix, content)
  write(archiveManifest, cleanManifest)
  aggregate('restored aggregate against trusted baseline')
  if (!bilingual) console.log('PASS English-only Notes lifecycle acceptance completed')
  complete = true
} finally {
  writeReport(join(seed, `.artifacts/notes-acceptance${bilingual ? '' : '-en'}.json`), { ...source, complete, bilingual, baselineRevision, toolHash: createHash('sha256').update(readFileSync(import.meta.filename)).digest('hex'), node: process.version, workspace, results })
  if (complete) rmSync(workspace, { recursive: true })
  else console.error(`Failed Notes fixture retained: ${workspace}`)
}
