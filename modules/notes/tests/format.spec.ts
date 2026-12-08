import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { checkNoteFormat } from '../src/verify-agent-note-format.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })
const body = '---\ntype: Decision\ntitle: Older decision\ndecision_status: proposed\n---\n\n## Problem\n\nA repeatable choice needs a record.\n\n## Proposal\n\nUse a local file.\n\n## Alternatives considered\n\n**External service:** the fixture must work independently.\n\n## Acceptance criteria\n\nThe file can be checked.\n\n## Risks\n\nThe fixture is not product history.\n'
function fixture(): { root: string; file: string } {
  const root = mkdtempSync(join(tmpdir(), 'note-format-'))
  roots.push(root)
  const directory = join(root, '.agents/notes/proposed/process')
  mkdirSync(directory, { recursive: true })
  const file = join(directory, '2020-01-01-fixture.md')
  writeFileSync(file, body)
  return { root, file }
}

describe('Note format independent of pairing and document links', () => {
  it('accepts an OKF Note without a body H1, including quoted historical markers', () => {
    const { root, file } = fixture()
    expect(checkNoteFormat(root).status).toBe('passed')
    writeFileSync(file, body + '\nHistorical evidence quotes `XXX: legacy ADR/RFC body format`; this is not a format exemption.\n')
    expect(checkNoteFormat(root).status).toBe('passed')
  })

  it('rejects the old heading and status format in an active record', () => {
    const { root, file } = fixture()
    writeFileSync(file, body.replace(/^---[\s\S]*?^---/m, '# Agent Note: Older decision\n\nStatus: proposed'))
    expect(checkNoteFormat(root).status).toBe('findings')
  })

  it.each([
    ['type: Decision', 'type: Article', 'type'],
    ['title: Older decision', 'title: " "', 'title'],
    ['decision_status: proposed', 'decision_status: implemented', 'decision_status'],
    ['decision_status: proposed', 'decision_status: proposed\narchive_date: 2020-01-02', 'archive_date'],
  ])('rejects invalid active metadata: %s -> %s', (before, after, field) => {
    const { root, file } = fixture()
    writeFileSync(file, body.replace(before, after))
    const result = checkNoteFormat(root)
    expect(result.status).toBe('findings')
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ message: expect.stringContaining(field) }))
  })

  it('requires a nonblank rejection reason in a rejected Note', () => {
    const { root, file } = fixture()
    const directory = join(root, '.agents/notes/rejected/process')
    mkdirSync(directory, { recursive: true })
    const rejected = join(directory, basename(file))
    renameSync(file, rejected)
    const rejectedBody = body.replace('decision_status: proposed', 'decision_status: rejected')
    writeFileSync(rejected, rejectedBody)
    expect(checkNoteFormat(root).diagnostics).toContainEqual(expect.objectContaining({ code: 'invalid-rejection-reason' }))

    writeFileSync(rejected, rejectedBody.replace('decision_status: rejected', 'decision_status: rejected\nrejection_reason: duplicates an existing decision'))
    expect(checkNoteFormat(root).status).toBe('passed')
  })

  it('requires alternatives even when a Note claims a historical exemption', () => {
    const { root, file } = fixture()
    writeFileSync(file, body.replace('## Alternatives considered', '<!-- agent-note-format: alternatives-not-recorded (pre-format Agent Note) -->'))
    const result = checkNoteFormat(root)
    expect(result.status).toBe('findings')
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ source: 'note-format', code: 'missing-section', message: expect.stringContaining('missing `## Alternatives considered`') }))
  })
})
