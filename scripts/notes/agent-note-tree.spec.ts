import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { walkAgentNoteTree } from './agent-note-tree.ts'

const roots: string[] = []

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

function fixture(paths: string[]): string {
  const root = mkdtempSync(join(tmpdir(), 'agent-note-tree-'))
  roots.push(root)
  for (const path of paths) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), 'Agent Note artifact.\n')
  }
  return root
}

describe('Agent Note tree', () => {
  it.each(['proposed', 'implemented', 'rejected'])('accepts a standalone English %s Note without i18n files', lifecycle => {
    const rel = `${lifecycle}/process/2026-09-22-english.md`
    expect(walkAgentNoteTree(fixture([rel]))).toEqual({
      notes: [{ lifecycle, rel, date: '2026-09-22' }],
      errors: [],
    })
  })

  it('returns each English Note once from a mixed single-file and bilingual tree', () => {
    const source = 'implemented/process/2026-09-22-bilingual.md'
    const single = 'implemented/feature/2026-09-22-english.md'
    const root = fixture([
      source,
      source.replace(/\.md$/, '.zh.md'),
      source.replace(/\.md$/, '.i18n.yaml'),
      single,
      'implemented/AGENTS.md',
      'rejected/CLAUDE.md',
      'archived/process/2026-09-21-frozen.zh.md',
    ])
    const result = walkAgentNoteTree(root)
    expect(result.errors).toEqual([])
    expect(result.notes).toHaveLength(2)
    expect(result.notes).toEqual(expect.arrayContaining([
      { lifecycle: 'implemented', rel: source, date: '2026-09-22' },
      { lifecycle: 'implemented', rel: single, date: '2026-09-22' },
    ]))
  })

  it.each([
    { suffixes: ['.zh.md'] },
    { suffixes: ['.i18n.yaml'] },
    { suffixes: ['.zh.md', '.i18n.yaml'] },
    { suffixes: ['.md', '.zh.md'] },
    { suffixes: ['.md', '.i18n.yaml'] },
  ])('rejects an incomplete artifact set $suffixes', ({ suffixes }) => {
    const stem = 'proposed/process/2026-09-22-incomplete'
    const result = walkAgentNoteTree(fixture(suffixes.map(suffix => stem + suffix)))
    expect(result.errors.join('\n')).toContain('incomplete Agent Note triplet')
    expect(result.errors.join('\n')).toContain(stem)
  })

  it.each(['.zh.md', '.i18n.yaml'])('checks the class of an isolated %s companion', suffix => {
    const path = `implemented/unknown/2026-09-22-example${suffix}`
    const result = walkAgentNoteTree(fixture([path]))
    expect(result.notes).toEqual([])
    expect(result.errors.join('\n')).toContain('unknown class folder')
    expect(result.errors.join('\n')).toContain('implemented/unknown/2026-09-22-example.md')
  })

  it.each([
    'proposed/2026-09-22-example.zh.md',
    'proposed/2026-09-22-example.i18n.yaml',
    'proposed/process/nested/2026-09-22-example.zh.md',
    'proposed/process/nested/2026-09-22-example.i18n.yaml',
  ])('rejects an isolated companion at the wrong depth: %s', path => {
    const result = walkAgentNoteTree(fixture([path]))
    expect(result.notes).toEqual([])
    expect(result.errors.join('\n')).toContain('expected {lifecycle}/{class}/')
    expect(result.errors.join('\n')).toContain(path.replace(/\.(?:zh\.md|i18n\.yaml)$/, '.md'))
  })

  it.each(['.zh.md', '.i18n.yaml'])('checks the filename of an isolated %s companion', suffix => {
    const path = `implemented/process/undated${suffix}`
    const result = walkAgentNoteTree(fixture([path]))
    expect(result.notes).toEqual([])
    expect(result.errors.join('\n')).toContain('filename must be yyyy-mm-dd-topic')
    expect(result.errors.join('\n')).toContain('implemented/process/undated.md')
  })
})
