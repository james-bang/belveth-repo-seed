import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { checkNoteFormat } from '../../../src/modules/notes/verify-agent-note-format.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })
const body = '# Agent Note: Older decision\n\nStatus: proposed\n\n## Problem\n\nA repeatable choice needs a record.\n\n## Proposal\n\nUse a local file.\n\n## Alternatives considered\n\n**External service:** the fixture must work independently.\n\n## Acceptance criteria\n\nThe file can be checked.\n\n## Risks\n\nThe fixture is not product history.\n'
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
  it('accepts a complete older Note, including quoted historical markers', () => {
    const { root, file } = fixture()
    expect(checkNoteFormat(root).status).toBe('passed')
    writeFileSync(file, body + '\nHistorical evidence quotes `XXX: legacy ADR/RFC body format`; this is not a format exemption.\n')
    expect(checkNoteFormat(root).status).toBe('passed')
  })

  it('requires alternatives even when an older Note claims a historical exemption', () => {
    const { root, file } = fixture()
    writeFileSync(file, body.replace('## Alternatives considered', '<!-- agent-note-format: alternatives-not-recorded (pre-format Agent Note) -->'))
    const result = checkNoteFormat(root)
    expect(result.status).toBe('findings')
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ source: 'note-format', code: 'missing-section', message: expect.stringContaining('missing `## Alternatives considered`') }))
  })
})
