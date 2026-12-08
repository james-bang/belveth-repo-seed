import { describe, expect, it } from 'vitest'
import { repoPathMatches } from '../../../foundation/src/workspace/files.ts'
import { extendArchiveManifest, parseArchiveManifest, renderArchiveManifest, validateArchiveArtifacts, validateArchiveManifestExtension, validateArchiveDocuments, type ArchiveManifest } from '../src/archived-agent-notes.ts'
import { gitBlobHash } from '../../../foundation/src/workspace/git.ts'

function fixture(): Map<string, Buffer> {
  const base = '2026-07-26-example'
  const source = Buffer.from(`---\ntype: Decision\ntitle: Example\ndecision_status: implemented\narchive_date: 2026-07-26\n---\n\nEnglish | [中文](${base}.zh.md)\n\n## Problem\n\nExample.\n`)
  const zh = Buffer.from(`---\ntype: Decision\ntitle: 示例\ndecision_status: implemented\narchive_date: 2026-07-26\n---\n\n[English](${base}.md) | 中文\n\n## 问题\n\n示例。\n`)
  const meta = Buffer.from(`${base}.md: ${gitBlobHash(source)}\n${base}.zh.md: ${gitBlobHash(zh)}\n`)
  return new Map([
    [`process/${base}.md`, source],
    [`process/${base}.zh.md`, zh],
    [`process/${base}.i18n.yaml`, meta],
  ])
}

function singleFileFixture(): Map<string, Buffer> {
  return new Map([
    ['process/2026-07-27-english.md', Buffer.from('---\ntype: Decision\ntitle: English\ndecision_status: implemented\narchive_date: 2026-07-28\n---\n\n## Problem\n\nExample.\n')],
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
    expect(validateArchiveArtifacts(fixture(), {})).toEqual([])
  })

  it('accepts an English single-file archive without a language switcher', () => {
    expect(validateArchiveArtifacts(singleFileFixture(), {})).toEqual([])
  })

  it('accepts English single-file and bilingual archives in the same tree', () => {
    expect(validateArchiveArtifacts(new Map([...fixture(), ...singleFileFixture()]), {})).toEqual([])
  })

  it.each([
    { suffixes: ['.zh.md'] },
    { suffixes: ['.i18n.yaml'] },
    { suffixes: ['.zh.md', '.i18n.yaml'] },
  ])('rejects an incomplete archived artifact set $suffixes', ({ suffixes }) => {
    const stem = 'process/2026-07-26-example'
    const retained = new Set(suffixes.map(suffix => stem + suffix))
    const artifacts = new Map([...fixture()].filter(([path]) => retained.has(path)))
    expect(validateArchiveArtifacts(artifacts, {}).join('\n')).toContain('missing primary record')
  })

  it.each([
    ['type: Decision', 'type: Article', 'type'],
    ['title: English', 'title: " "', 'title'],
    ['decision_status: implemented', 'decision_status: proposed', 'decision_status'],
    ['archive_date: 2026-07-28', '', 'archive_date'],
    ['archive_date: 2026-07-28', 'archive_date: 2026-02-30', 'archive_date'],
    ['archive_date: 2026-07-28', 'archive_date: 2026-07-26', 'predates the note filename'],
  ])('rejects invalid single-file archive metadata: %s -> %s', (before, after, error) => {
    const artifacts = singleFileFixture()
    const path = 'process/2026-07-27-english.md'
    artifacts.set(path, Buffer.from(artifacts.get(path)!.toString('utf8').replace(before, after)))
    expect(validateArchiveArtifacts(artifacts, {}).join('\n')).toContain(error)
  })

  it('validates related Note metadata only when explicitly selected by the application', () => {
    const documents = new Map([...fixture()].filter(([path]) => path.endsWith('.md')))
    const path = 'process/2026-07-26-example.zh.md'
    documents.set(path, Buffer.from(documents.get(path)!.toString().replace('archive_date: 2026-07-26', 'archive_date: 2026-07-27')))
    expect(validateArchiveDocuments(documents).join('\n')).toContain('related Note archive dates differ')
    expect(validateArchiveArtifacts(documents, {})).toEqual([])
  })

  it('treats attachment bytes as opaque, including retained translation material', () => {
    const artifacts = singleFileFixture()
    artifacts.set('process/2026-07-27-english.zh.md', Buffer.from('inactive material'))
    artifacts.set('process/2026-07-27-english.diagram.svg', Buffer.from('<svg/>'))
    expect(validateArchiveArtifacts(artifacts, {})).toEqual([])
  })

  it('rejects adding attachments to a sealed record, including a rewritten manifest', () => {
    const artifacts = singleFileFixture()
    const initial = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    const baseline: ArchiveManifest = { version: 1, files: initial.files }
    const path = 'process/2026-07-27-english.extra.json'
    artifacts.set(path, Buffer.from('{}'))
    expect(extendArchiveManifest(baseline, artifacts).errors).toContain(`${path}: cannot add an attachment to a sealed record`)
    const forged = extendArchiveManifest({ version: 1, files: {} }, artifacts)
    expect(validateArchiveManifestExtension(baseline, { version: 1, files: forged.files })).toContain(`${path}: cannot add an attachment to a sealed record`)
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
