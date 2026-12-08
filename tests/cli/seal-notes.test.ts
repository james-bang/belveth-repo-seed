import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { test } from 'node:test'
import { extendArchiveManifest, renderArchiveManifest } from '../../modules/notes/src/archived-agent-notes.ts'
import { sealNotes } from '../../modules/notes/src/verify-archived-agent-notes.ts'
import { gitBlobHash } from '../../modules/workspace/src/git.ts'

const cli = resolve(import.meta.dirname, '../../dist/cli.js')
const stem = '2026-11-12-example'
const prefix = '.agents/notes/archived/process/'
const manifest = '.agents/notes/archived/manifest.json'
function fixture(t: { after: (cleanup: () => void) => void }, bilingual = true) {
  const root = mkdtempSync(join(tmpdir(), 'seal-notes-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  mkdirSync(join(root, prefix), { recursive: true })
  writeFileSync(join(root, '.agents/notes/archived/AGENTS.md'), '# Frozen records\n')
  writeFileSync(join(root, manifest), '{"version":1,"files":{}}\n')
  writeFileSync(join(root, '.agents/repo-seed-config.yml'), `checks: [notes${bilingual ? ', i18n' : ''}]\n${bilingual ? 'i18n:\n  include: [".agents/notes/implemented/**/*.md"]\n  ignore: [".agents/notes/archived/**"]\n  excluded: []\n' : ''}`)
  const commit = (message: string) => {
    for (const args of [['add', '.'], ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', message]]) {
      const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
      assert.equal(result.status, 0, result.stderr)
    }
  }
  assert.equal(spawnSync('git', ['init', '--quiet'], { cwd: root }).status, 0)
  commit('Baseline')
  const write = (suffix: string, text: string) => writeFileSync(join(root, `${prefix}${stem}${suffix}`), text)
  const read = (suffix: string) => readFileSync(join(root, `${prefix}${stem}${suffix}`), 'utf8')
  write('.md', `---\ntype: Decision\ntitle: Example\ndecision_status: implemented\narchive_date: 2026-11-12\n---\n\nEnglish | [中文](${stem}.zh.md)\n\n## Problem\n\nText.\n`)
  write('.zh.md', `---\ntype: Decision\ntitle: 示例\ndecision_status: implemented\narchive_date: 2026-11-12\n---\n\n[English](${stem}.md) | 中文\n\n## 问题\n\n正文。\n`)
  const record = () => write('.i18n.yaml', `${stem}.md: ${gitBlobHash(Buffer.from(read('.md')))}\n${stem}.zh.md: ${gitBlobHash(Buffer.from(read('.zh.md')))}\n`)
  record()
  const seal = () => spawnSync(process.execPath, [cli, '--project', root, 'notes', 'seal', '--base', 'HEAD'], { encoding: 'utf8' })
  return { root, read, write, record, seal, commit }
}

test('archive preparation uses original active scope and accepts a complete selected pair', t => {
  const f = fixture(t)
  assert.equal(f.seal().status, 0)
  const before = readFileSync(join(f.root, manifest))
  assert.equal(f.seal().status, 0)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
})

test('archive preparation resolves links to other records in the same batch', t => {
  const f = fixture(t)
  const other = '2026-11-12-other'
  const source = f.read('.md').replaceAll(stem, other)
  const zh = f.read('.zh.md').replaceAll(stem, other)
  writeFileSync(join(f.root, prefix, `${other}.md`), source)
  writeFileSync(join(f.root, prefix, `${other}.zh.md`), zh)
  writeFileSync(join(f.root, prefix, `${other}.i18n.yaml`), `${other}.md: ${gitBlobHash(Buffer.from(source))}\n${other}.zh.md: ${gitBlobHash(Buffer.from(zh))}\n`)

  f.write('.md', f.read('.md') + `\n[Other](${other}.md)\n`)
  f.write('.zh.md', f.read('.zh.md') + `\n[另一条](${other}.md)\n`)
  f.record()
  const rejected = f.seal()
  assert.equal(rejected.status, 1, rejected.stdout + rejected.stderr)
  assert.match(rejected.stdout, /wrong-locale/)

  f.write('.zh.md', f.read('.zh.md').replace(`${other}.md`, `${other}.zh.md`))
  f.record()
  const sealed = f.seal()
  assert.equal(sealed.status, 0, sealed.stdout + sealed.stderr)
  assert.match(sealed.stdout, /sealed 6 new artifact/)
})

test('sealing rejects changes to the snapshot seen by archive preparation', t => {
  const f = fixture(t, false)
  const suffixes = ['.md', '.zh.md', '.i18n.yaml']
  const original = new Map(suffixes.map(suffix => [`process/${stem}${suffix}`, Buffer.from(f.read(suffix))]))
  const before = readFileSync(join(f.root, manifest))
  const result = sealNotes(f.root, 'HEAD', ({ artifacts, baseline }) => {
    assert.deepEqual(artifacts, original)
    assert.deepEqual(baseline.files, {})
    f.write('.md', f.read('.md') + '\nChanged during preparation.\n')
    return []
  })
  assert.equal(result.status, 'findings')
  assert.match(result.diagnostics![0]!.message, /Archive changed during sealing/)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
})

for (const suffixes of [['.zh.md'], ['.i18n.yaml'], ['.zh.md', '.i18n.yaml']]) {
  test(`archive preparation rejects selected incomplete pair missing ${suffixes.join(', ')}`, t => {
    const f = fixture(t)
    for (const suffix of suffixes) rmSync(join(f.root, `${prefix}${stem}${suffix}`))
    const before = readFileSync(join(f.root, manifest))
    const result = f.seal()
    assert.equal(result.status, 1, result.stdout + result.stderr)
    assert.match(result.stdout, /incomplete pair/)
    assert.deepEqual(readFileSync(join(f.root, manifest)), before)
  })
}
for (const suffix of ['.md', '.zh.md']) {
  test(`archive preparation rejects stale ${suffix} bytes`, t => {
    const f = fixture(t)
    f.write(suffix, f.read(suffix) + '\nChanged.\n')
    const result = f.seal()
    assert.equal(result.status, 1)
    assert.match(result.stdout, /out-of-sync/)
  })
  test(`archive preparation rejects a missing ${suffix} switcher after hash confirmation`, t => {
    const f = fixture(t)
    f.write(suffix, f.read(suffix).replace(/^.*\|.*\n/m, ''))
    f.record()
    const result = f.seal()
    assert.equal(result.status, 1)
    assert.match(result.stdout, /missing-switcher/)
  })
}
test('archive preparation rejects inconsistent related Note metadata after hash confirmation', t => {
  const f = fixture(t)
  f.write('.zh.md', f.read('.zh.md').replace('archive_date: 2026-11-12', 'archive_date: 2026-11-13'))
  f.record()
  const result = f.seal()
  assert.equal(result.status, 1)
  assert.match(result.stdout, /archive dates differ/)
})
test('archive preparation rejects structural drift after hash confirmation', t => {
  const f = fixture(t)
  f.write('.zh.md', f.read('.zh.md') + '\n## 多余章节\n')
  f.record()
  const result = f.seal()
  assert.equal(result.status, 1)
  assert.match(result.stdout, /structure-mismatch/)
})
test('Notes without i18n seals opaque attachments and forbids late additions', t => {
  const f = fixture(t, false)
  f.write('.zh.md', 'inactive translation')
  f.write('.i18n.yaml', 'inactive record')
  f.write('.diagram.svg', '<svg/>')
  assert.equal(f.seal().status, 0)
  const before = readFileSync(join(f.root, manifest))
  f.write('.data.json', '{}')
  const result = f.seal()
  assert.equal(result.status, 1)
  assert.match(result.stdout, /cannot add an attachment to a sealed record/)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
})

test('hand-written new seals cannot bypass selected pair preparation', t => {
  const f = fixture(t)
  f.write('.zh.md', f.read('.zh.md') + '\nDrift.\n')
  const artifacts = new Map(['.md', '.zh.md', '.i18n.yaml'].map(suffix => [`process/${stem}${suffix}`, Buffer.from(f.read(suffix))]))
  const forged = extendArchiveManifest({ version: 1, files: {} }, artifacts)
  writeFileSync(join(f.root, manifest), JSON.stringify({ version: 1, files: forged.files }))
  const before = readFileSync(join(f.root, manifest))
  const result = f.seal()
  assert.equal(result.status, 1)
  assert.match(result.stdout, /out-of-sync/)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
})

test('legacy archive bytes require a matching seal in the trusted baseline', t => {
  const f = fixture(t)
  f.write('.md', '# Agent Note: Historical example\n\nStatus: implemented\nArchived: 2026-11-12\n\n## Problem\n\nHistorical body.\n')
  const suffixes = ['.md', '.zh.md', '.i18n.yaml']
  const artifacts = new Map(suffixes.map(suffix => [`process/${stem}${suffix}`, Buffer.from(f.read(suffix))]))
  const seals = extendArchiveManifest({ version: 1, files: {} }, artifacts)
  writeFileSync(join(f.root, manifest), renderArchiveManifest(seals.files))
  const before = readFileSync(join(f.root, manifest))

  const rejected = f.seal()
  assert.equal(rejected.status, 1, rejected.stdout + rejected.stderr)
  assert.match(rejected.stdout, /frontmatter/)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)

  f.commit('Historical sealed record')
  const trusted = f.seal()
  assert.equal(trusted.status, 0, trusted.stdout + trusted.stderr)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
  for (const [path, bytes] of artifacts) assert.deepEqual(readFileSync(join(f.root, '.agents/notes/archived', path)), bytes)
})

test('committed frozen attachments are not translated when i18n is later selected', t => {
  const f = fixture(t, false)
  f.write('.zh.md', 'inactive translation')
  f.write('.i18n.yaml', 'inactive record')
  assert.equal(f.seal().status, 0)
  f.commit('Sealed record')
  writeFileSync(join(f.root, '.agents/repo-seed-config.yml'), 'checks: [notes, i18n]\ni18n:\n  include: [".agents/notes/implemented/**/*.md"]\n  ignore: [".agents/notes/archived/**"]\n  excluded: []\n')
  const before = readFileSync(join(f.root, manifest))
  assert.equal(f.seal().status, 0)
  assert.deepEqual(readFileSync(join(f.root, manifest)), before)
})
