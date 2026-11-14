import type { Diagnostic } from '../../../foundation/src/result.ts';
import { checkResult, type Result } from '../../../foundation/src/result.ts'
/**
 * Enforce Agent Note headers, lifecycle-specific sections, and alternatives. Classification and filenames belong to the sibling tree gate;
 * translation structure belongs to the pairing gate. Exact format and
 * required sections live in `.agents/references/notes/README.md`.
 */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { walkAgentNoteTree } from './agent-note-tree.ts'

/** Status-line grammar per lifecycle folder. */
const STATUS: Record<string, RegExp> = {
  proposed: /^Status: proposed$/,
  implemented: /^Status: implemented$/,
  rejected: /^Status: rejected — .+$/,
}

/** Required `##` headings per lifecycle, beyond the universal `## Problem` opener. */
const REQUIRED: Record<string, string[]> = {
  proposed: ['## Proposal', '## Acceptance criteria', '## Risks'],
  implemented: ['## Decision', '## Consequences'],
  rejected: ['## Proposal'],
}

/** Headings banned in `implemented/` — proposal-era spec-speak per the slop checklist. */
const BANNED_IMPLEMENTED = /^## (?:Proposal\b|Plan\b|Migration plan\b|Acceptance criteria\b)/i

export function checkNoteFormat(root: string, selected?: string[]): Result {
const agentNoteRoot = resolve(root, '.agents/notes')
const { notes, errors } = walkAgentNoteTree(agentNoteRoot)
const diagnostics: Diagnostic[] = []

for (const note of notes) {
  if (selected && !selected.includes(`.agents/notes/${note.rel}`)) continue
  const fail = (code: string, msg: string, line = 1): void => {
    diagnostics.push({ file: `.agents/notes/${note.rel}`, line, column: 1, source: 'note-format', code, severity: 'error', message: msg })
  }
  const lines = readFileSync(resolve(agentNoteRoot, note.rel), 'utf8').split('\n')
  // Format tokens inside fenced examples are not document structure.
  let inFence = false
  const prose = lines.map((text, index) => ({ text, line: index + 1 })).filter(({ text }) => {
    if (text.startsWith('```')) {
      inFence = !inFence
      return false
    }
    return !inFence
  })

  if (!/^# Agent Note: \S/.test(lines[0] ?? '')) fail('invalid-title', 'line 1 must be `# Agent Note: <title>`')
  if (lines[1] !== '') fail('invalid-header', 'line 2 must be blank', 2)
  const status = STATUS[note.lifecycle]
  if (status !== undefined && !status.test(lines[2] ?? '')) {
    fail('invalid-status', `line 3 must match the ${note.lifecycle} status grammar (${String(status)})`, 3)
  }
  if (lines[3] !== '') fail('invalid-header', 'line 4 must be blank', 4)
  for (const row of prose.filter(row => row.line !== 3 && row.text.startsWith('Status:'))) {
    fail('duplicate-status', 'the line-3 `Status:` line must be the only one in the file', row.line)
  }

  const h2s = prose.filter(row => row.text.startsWith('## ')).map(row => ({ ...row, text: row.text.trimEnd() }))
  if (h2s[0]?.text !== '## Problem') fail('first-section', `the first section must be \`## Problem\` (got ${JSON.stringify(h2s[0]?.text ?? '<none>')})`, h2s[0]?.line ?? 1)
  for (const required of REQUIRED[note.lifecycle] ?? []) {
    if (!h2s.some(row => row.text === required)) fail('missing-section', `missing the required \`${required}\` section`)
  }
  if (note.lifecycle === 'implemented') {
    for (const row of h2s.filter(row => BANNED_IMPLEMENTED.test(row.text))) {
      fail('proposal-section', `\`${row.text}\` is a proposal-era heading; an implemented Agent Note states what is (fold it into Decision/Consequences/Testing)`, row.line)
    }
  }

  if (!h2s.some(row => row.text === '## Alternatives considered')) fail('missing-section', 'missing `## Alternatives considered` — see .agents/references/notes/README.md § The file format')
}

const result = checkResult('note-format', notes.filter(note => !selected || selected.includes(`.agents/notes/${note.rel}`)).map(note => `.agents/notes/${note.rel}`), errors)
result.diagnostics!.push(...diagnostics)
if (diagnostics.length) result.status = 'findings'
return result
}
