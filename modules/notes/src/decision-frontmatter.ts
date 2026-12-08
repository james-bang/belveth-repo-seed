import { basename } from 'node:path'
import { parseFrontmatterData, stripFrontmatter, yamlFindings } from '../../../foundation/src/formats/frontmatter.ts'
import { runOkfFrontmatterRules } from '../../../foundation/src/okf/frontmatter/registry.ts'
import type { Diagnostic } from '../../../foundation/src/result.ts'
import type { AgentNoteLifecycle } from './agent-note-tree.ts'

function validDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function checkDecisionFrontmatter(text: string, file: string, lifecycle: AgentNoteLifecycle | 'archived') {
  const { frontmatter, body } = stripFrontmatter(text)
  const bodyLineOffset = frontmatter.split('\n').length - 1
  const diagnostics = yamlFindings(text, file)
  const fail = (code: string, message: string, line = 1): void => {
    diagnostics.push({ file, line, column: 1, source: 'note-format', code, severity: 'error', message })
  }
  if (!frontmatter && !diagnostics.length) fail('missing-frontmatter', 'Agent Notes require OKF YAML frontmatter')
  if (diagnostics.length) return { body, bodyLineOffset, diagnostics, archiveDate: undefined }

  const { data, keyLines } = parseFrontmatterData(text)
  const fieldLine = (field: string): number => (keyLines.get(field) ?? 0) + 1
  const archived = lifecycle === 'archived'
  const expectedStatus = archived ? 'implemented' : lifecycle
  if (data.type !== 'Decision') fail('invalid-type', '`type` must be `Decision`', fieldLine('type'))
  if (typeof data.title !== 'string' || !data.title.trim()) fail('invalid-title', '`title` must be nonblank text', fieldLine('title'))
  if (data.decision_status !== expectedStatus) fail('invalid-status', `\`decision_status\` must be \`${expectedStatus}\``, fieldLine('decision_status'))
  if (expectedStatus === 'rejected' && (typeof data.rejection_reason !== 'string' || !data.rejection_reason.trim())) {
    fail('invalid-rejection-reason', 'rejected Notes require a nonblank `rejection_reason`', fieldLine('rejection_reason'))
  }

  let archiveDate: string | undefined
  if (archived) {
    const date = data.archive_date
    if (typeof date !== 'string' || !validDate(date)) {
      fail('invalid-archive-date', '`archive_date` must be `YYYY-MM-DD` with a valid date', fieldLine('archive_date'))
    } else if (date < basename(file).slice(0, 10)) {
      fail('invalid-archive-date', `archive date ${date} predates the note filename`, fieldLine('archive_date'))
    } else {
      archiveDate = date
    }
  } else if (Object.hasOwn(data, 'archive_date')) {
    fail('unexpected-archive-date', '`archive_date` is only allowed on archived Notes', fieldLine('archive_date'))
  }

  if (!diagnostics.length) {
    for (const { range, code, severity, message, source } of runOkfFrontmatterRules(text, undefined, file)) {
      diagnostics.push({ file, line: range.start.line + 1, column: range.start.character + 1, source, code, severity, message })
    }
  }
  return { body, bodyLineOffset, diagnostics, archiveDate }
}
