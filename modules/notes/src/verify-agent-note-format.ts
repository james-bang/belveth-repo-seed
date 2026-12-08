import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseMarkdown } from '../../../foundation/src/formats/markdown.ts'
import { checkResult, type Diagnostic, type Result } from '../../../foundation/src/result.ts'
import { walkAgentNoteTree, type AgentNoteLifecycle } from './agent-note-tree.ts'
import { checkDecisionFrontmatter } from './decision-frontmatter.ts'

const REQUIRED: Record<AgentNoteLifecycle, readonly string[]> = {
  proposed: ['## Proposal', '## Acceptance criteria', '## Risks'],
  implemented: ['## Decision', '## Consequences'],
  rejected: ['## Proposal'],
}

const BANNED_IMPLEMENTED = /^## (?:Proposal\b|Plan\b|Migration plan\b|Acceptance criteria\b)/i

export function checkNoteFormat(root: string, selected?: string[]): Result {
  const agentNoteRoot = resolve(root, '.agents/notes')
  const { notes, errors } = walkAgentNoteTree(agentNoteRoot)
  const diagnostics: Diagnostic[] = []
  const files: string[] = []

  for (const note of notes) {
    const file = `.agents/notes/${note.rel}`
    if (selected && !selected.includes(file)) continue
    files.push(file)
    const fail = (code: string, message: string, line = 1): void => {
      diagnostics.push({ file, line, column: 1, source: 'note-format', code, severity: 'error', message })
    }

    const text = readFileSync(resolve(agentNoteRoot, note.rel), 'utf8')
    const { body, bodyLineOffset, diagnostics: metadata } = checkDecisionFrontmatter(text, file, note.lifecycle)
    diagnostics.push(...metadata)
    const lines = body.split('\n')
    const h2s = parseMarkdown(body).children.flatMap(node => {
      if (node.type !== 'heading' || node.depth !== 2) return []
      const line = node.position!.start.line
      const text = lines[line - 1]!.trimEnd()
      return text.startsWith('## ') ? [{ text, line: bodyLineOffset + line }] : []
    })

    if (h2s[0]?.text !== '## Problem') fail('first-section', `the first section must be \`## Problem\` (got ${JSON.stringify(h2s[0]?.text ?? '<none>')})`, h2s[0]?.line ?? 1)
    for (const required of REQUIRED[note.lifecycle]) {
      if (!h2s.some(row => row.text === required)) fail('missing-section', `missing the required \`${required}\` section`)
    }
    if (note.lifecycle === 'implemented') {
      for (const row of h2s.filter(row => BANNED_IMPLEMENTED.test(row.text))) {
        fail('proposal-section', `\`${row.text}\` is a proposal-era heading; an implemented Agent Note states what is (fold it into Decision/Consequences/Testing)`, row.line)
      }
    }

    if (!h2s.some(row => row.text === '## Alternatives considered')) fail('missing-section', 'missing `## Alternatives considered` — see .agents/references/notes/README.md § The file format')
  }

  const result = checkResult('note-format', files, errors)
  result.diagnostics!.push(...diagnostics)
  if (diagnostics.length) result.status = 'findings'
  return result
}
