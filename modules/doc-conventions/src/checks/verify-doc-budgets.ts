import { CONFIG_PATH, requireConfiguration } from '../../../workspace/src/config.ts'
import { checkResult, type Result } from '../../../result.ts'
/**
 * Enforce `wc -w`-style ceilings from `.agents/repo-seed-config.yml docs.budgets`.
 * Missing files and invalid ceilings fail; `--list` reports current usage.
 * Only listed standing docs are budgeted. Ceilings ratchet down with at least
 * 5% headroom; raising one requires the justification defined in
 * `.agents/references/documentation-standard.md`.
 */

import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export function parseDocBudgets(docs: unknown): Record<string, unknown> {
  const manifest = (docs as { budgets?: unknown } | undefined)?.budgets
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error(`${CONFIG_PATH}: docs.budgets must be an object of file ceilings`)
  return manifest as Record<string, unknown>
}

export function checkBudgets(root: string, listOnly = false, selected?: string[]): Result {

/** `wc -w` equivalent: count whitespace-delimited tokens. */
function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

const manifest = parseDocBudgets(requireConfiguration(root).docs)


const failures: string[] = []
const rows: string[] = []

for (const [path, ceiling] of Object.entries(manifest)) {
  if (selected && !selected.includes(path)) continue
  if (typeof ceiling !== 'number' || !Number.isInteger(ceiling) || ceiling <= 0) {
    throw new Error(`${path}: ceiling must be a positive integer, got ${ceiling}`)
  }
  const abs = resolve(root, path)
  if (!existsSync(abs)) {
    rows.push(`MISS  ${'—'.padStart(6)} / ${String(ceiling).padEnd(6)} ${path}`)
    failures.push(`${path}: budgeted file does not exist (renamed or deleted? update .agents/repo-seed-config.yml docs.budgets in the same change)`)
    continue
  }
  const words = countWords(readFileSync(abs, 'utf8'))
  rows.push(`${words <= ceiling ? 'ok  ' : 'OVER'}  ${String(words).padStart(6)} / ${String(ceiling).padEnd(6)} ${path}`)
  if (words > ceiling) {
    failures.push(`${path}: ${words} words exceeds the ${ceiling}-word ceiling — relocate or condense per .agents/references/documentation-standard.md (raising the ceiling requires justification in the PR)`)
  }
}

return checkResult('doc-budgets', Object.keys(manifest).filter(path => !selected || selected.includes(path)), listOnly ? [] : failures, listOnly ? rows : [])
}
