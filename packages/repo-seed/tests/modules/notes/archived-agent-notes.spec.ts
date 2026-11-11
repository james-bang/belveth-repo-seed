import { describe, expect, it } from 'vitest'
import { repoPathMatches } from '../../../src/foundation/repository/files.ts'
import { extendArchiveManifest, parseArchiveManifest, renderArchiveManifest, validateArchiveArtifacts, validateArchiveManifestExtension, type ArchiveManifest } from '../../../src/modules/notes/archived-agent-notes.ts'
import { gitBlobHash } from '../../../src/foundation/repository/git-blob.ts'

function fixture(): Map<string, Buffer> {
  const base = '2026-07-26-example'
  const source = Buffer.from(`# Agent Note: Example\n\nStatus: implemented\nArchived: 2026-07-26\n\nEnglish | [中文](${base}.zh.md)\n\n## Problem\n\nExample.\n`)
  const zh = Buffer.from(`# Agent Note: 示例\n\nStatus: implemented\nArchived: 2026-07-26\n\n[English](${base}.md) | 中文\n\n## 问题\n\n示例。\n`)
  const meta = Buffer.from(`${base}.md: ${gitBlobHash(source)}\n${base}.zh.md: ${gitBlobHash(zh)}\n`)
  return new Map([
    [`process/${base}.md`, source],
    [`process/${base}.zh.md`, zh],
    [`process/${base}.i18n.yaml`, meta],
  ])
}

function singleFileFixture(): Map<string, Buffer> {
  return new Map([
    ['process/2026-07-27-english.md', Buffer.from('# Agent Note: English\n\nStatus: implemented\nArchived: 2026-07-28\n\n## Problem\n\nExample.\n')],
  ])
}

describe('archived Agent Notes', () => {
  it('expresses archive exclusions without treating active records as frozen', () => {
    const archived = '.agents/notes/archived/**'
    expect(repoPathMatches('.agents/notes/archived/process/example.md', archived)).toBe(true)
    expect(repoPathMatches('.agents\\notes\\archived\\process\\example.md', archived)).toBe(true)
    expect(repoPathMatches('.agents/notes/implemented/process/example.md', archived)).toBe(false)
  })

  it('accepts one complete implemented triplet with matching archive metadata', () => {
    expect(validateArchiveArtifacts(fixture())).toEqual([])
  })

  it('accepts an English single-file archive without a language switcher', () => {
    expect(validateArchiveArtifacts(singleFileFixture())).toEqual([])
  })

  it('accepts English single-file and bilingual archives in the same tree', () => {
    expect(validateArchiveArtifacts(new Map([...fixture(), ...singleFileFixture()]))).toEqual([])
  })

  it.each([
    { suffixes: ['.zh.md'] },
    { suffixes: ['.i18n.yaml'] },
    { suffixes: ['.zh.md', '.i18n.yaml'] },
    { suffixes: ['.md', '.zh.md'] },
    { suffixes: ['.md', '.i18n.yaml'] },
  ])('rejects an incomplete archived artifact set $suffixes', ({ suffixes }) => {
    const stem = 'process/2026-07-26-example'
    const retained = new Set(suffixes.map(suffix => stem + suffix))
    const artifacts = new Map([...fixture()].filter(([path]) => retained.has(path)))
    expect(validateArchiveArtifacts(artifacts).join('\n')).toContain('incomplete archived triplet')
  })

  it.each([
    ['# Agent Note: English', '# English', 'line 1 must be'],
    ['Status: implemented', 'Status: proposed', 'line 3 must be'],
    ['Archived: 2026-07-28', '', 'line 4 must be'],
    ['Archived: 2026-07-28', 'Archived: 2026-02-30', 'with a valid date'],
    ['Archived: 2026-07-28', 'Archived: 2026-07-26', 'predates the note filename'],
  ])('rejects invalid single-file archive metadata: %s -> %s', (before, after, error) => {
    const artifacts = singleFileFixture()
    const path = 'process/2026-07-27-english.md'
    artifacts.set(path, Buffer.from(artifacts.get(path)!.toString('utf8').replace(before, after)))
    expect(validateArchiveArtifacts(artifacts).join('\n')).toContain(error)
  })

  it('rejects different bilingual archive dates even when the sidecar hashes are current', () => {
    const artifacts = fixture()
    const base = '2026-07-26-example'
    const source = artifacts.get(`process/${base}.md`)!
    const zh = Buffer.from(artifacts.get(`process/${base}.zh.md`)!.toString('utf8').replace('Archived: 2026-07-26', 'Archived: 2026-07-27'))
    artifacts.set(`process/${base}.zh.md`, zh)
    artifacts.set(
      `process/${base}.i18n.yaml`,
      Buffer.from(`${base}.md: ${gitBlobHash(source)}\n${base}.zh.md: ${gitBlobHash(zh)}\n`),
    )
    expect(validateArchiveArtifacts(artifacts)).toEqual([
      `process/${base}: English and Chinese archive dates differ (2026-07-26 vs 2026-07-27)`,
    ])
  })

  it.each(['.md', '.zh.md'])('rejects a stale bilingual sidecar after the %s content changes', suffix => {
    const artifacts = fixture()
    const path = `process/2026-07-26-example${suffix}`
    artifacts.set(path, Buffer.concat([artifacts.get(path)!, Buffer.from('\nChanged content.\n')]))
    expect(validateArchiveArtifacts(artifacts)).toEqual([
      'process/2026-07-26-example.i18n.yaml: consistency record must contain the current Git blob hashes of both archived sides',
    ])
  })

  it.each(['.md', '.zh.md'])('keeps the language switcher required for a bilingual %s archive', suffix => {
    const artifacts = fixture()
    const base = '2026-07-26-example'
    const path = `process/${base}${suffix}`
    artifacts.set(path, Buffer.from(artifacts.get(path)!.toString('utf8').split('\n').filter((_, line) => line !== 5).join('\n')))
    artifacts.set(`process/${base}.i18n.yaml`, Buffer.from([
      `${base}.md: ${gitBlobHash(artifacts.get(`process/${base}.md`)!)}`,
      `${base}.zh.md: ${gitBlobHash(artifacts.get(`process/${base}.zh.md`)!)}`,
      '',
    ].join('\n')))
    expect(validateArchiveArtifacts(artifacts)).toEqual([expect.stringContaining(`${path}: line 6 must be`)])
  })

  it('extends the manifest without permitting a sealed change or removal', () => {
    const artifacts = fixture()
    const empty: ArchiveManifest = { version: 1, files: {} }
    const first = extendArchiveManifest(empty, artifacts)
    expect(first.errors).toEqual([])
    expect(first.added).toHaveLength(3)

    const sealed: ArchiveManifest = { version: 1, files: first.files }
    const changed = new Map(artifacts)
    changed.set('process/2026-07-26-example.md', Buffer.from('changed'))
    expect(extendArchiveManifest(sealed, changed).errors).toEqual([
      'process/2026-07-26-example.md: sealed content hash changed',
    ])
    changed.delete('process/2026-07-26-example.zh.md')
    expect(extendArchiveManifest(sealed, changed).errors).toContain(
      'process/2026-07-26-example.zh.md: sealed artifact is missing',
    )
  })

  it('rejects replacing manifest seals alongside changed archive content', () => {
    const artifacts = fixture()
    const initial = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    const baseline: ArchiveManifest = { version: 1, files: initial.files }
    const path = 'process/2026-07-26-example.md'
    const changedArtifacts = new Map(artifacts)
    changedArtifacts.set(path, Buffer.from('changed'))
    const replacement = extendArchiveManifest({ version: 1, files: {} }, changedArtifacts)
    const current: ArchiveManifest = { version: 1, files: replacement.files }

    expect(extendArchiveManifest(current, changedArtifacts).errors).toEqual([])
    expect(validateArchiveManifestExtension(baseline, current)).toEqual([
      `${path}: sealed manifest hash changed`,
    ])
    const removed: ArchiveManifest = {
      version: 1,
      files: Object.fromEntries(Object.entries(current.files).filter(([candidate]) => candidate !== path)),
    }
    expect(validateArchiveManifestExtension(baseline, removed)).toContain(
      `${path}: sealed manifest entry is missing`,
    )
  })

  it('appends a single-file archive without changing existing bilingual seals', () => {
    const artifacts = fixture()
    const initial = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    const baseline: ArchiveManifest = { version: 1, files: initial.files }
    const extended = extendArchiveManifest(baseline, new Map([...artifacts, ...singleFileFixture()]))

    expect(extended.errors).toEqual([])
    expect(extended.added).toEqual(['process/2026-07-27-english.md'])
    expect(validateArchiveManifestExtension(baseline, { version: 1, files: extended.files })).toEqual([])
  })

  it('rejects removing both companions from a sealed triplet even when their manifest entries are also removed', () => {
    const artifacts = fixture()
    const initial = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    const baseline: ArchiveManifest = { version: 1, files: initial.files }
    const companions = [
      'process/2026-07-26-example.zh.md',
      'process/2026-07-26-example.i18n.yaml',
    ]
    for (const path of companions) artifacts.delete(path)

    expect(extendArchiveManifest(baseline, artifacts).errors.sort()).toEqual(
      companions.map(path => `${path}: sealed artifact is missing`).sort(),
    )

    const replacement = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    const current: ArchiveManifest = { version: 1, files: replacement.files }
    expect(extendArchiveManifest(current, artifacts).errors).toEqual([])
    expect(validateArchiveManifestExtension(baseline, current).sort()).toEqual(
      companions.map(path => `${path}: sealed manifest entry is missing`).sort(),
    )
  })

  it('round-trips the deterministic manifest schema', () => {
    const content = renderArchiveManifest({ 'process/z.md': `sha256:${'a'.repeat(64)}` })
    expect(parseArchiveManifest(content)).toEqual({
      version: 1,
      files: { 'process/z.md': `sha256:${'a'.repeat(64)}` },
    })
  })
})
