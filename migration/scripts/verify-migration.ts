/** Check the recorded migration baseline; new adaptations require an explicit ledger update. */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { uniqueRepoFiles } from '../../scripts/repository/repo-files.ts'

interface MigrationFile {
  target: string
  targetHash: string
  original: string | null
  originalHash: string | null
  patch: string | null
  patchHash: string | null
  change: string
}
interface MigrationManifest {
  files: MigrationFile[]
  references: { path: string; hash: string }[]
}
const sha256 = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex')

function verifyMigration(root: string): string[] {
  const manifest: MigrationManifest = JSON.parse(readFileSync(resolve(root, 'migration/files.json'), 'utf8'))
  const violations: string[] = []
  const check = (path: string, expected: string): void => {
    const file = resolve(root, path)
    if (!existsSync(file)) violations.push(`${path}: recorded file is missing`)
    else if (sha256(file) !== expected) violations.push(`${path}: unrecorded change; review and update the migration ledger`)
  }
  const recorded = new Set(manifest.files.map(file => file.target))
  for (const file of manifest.files) {
    check(file.target, file.targetHash)
    if (file.original !== null) check(file.original, file.originalHash!)
    if (file.patch !== null) check(file.patch, file.patchHash!)
    if (!file.change) violations.push(`${file.target}: missing change record`)
  }
  for (const reference of manifest.references) check(reference.path, reference.hash)
  for (const file of uniqueRepoFiles(root, ['migration/scripts/**/*.ts', 'migration/scripts/**/*.py', 'tests/adoption/**/*.ts', 'tests/adoption/**/*.py', 'scripts/**/*.ts', 'scripts/**/*.py', 'scripts/**/*.sh', '.agents/skills/**/*.md', '.agents/skills/*/agents/*.yaml', 'docs/i18n/*.md', 'docs/i18n/*.yaml', '.agents/notes/AGENTS.md', '.agents/notes/README*', '.agents/notes/*/AGENTS.md'])) {
    const relative = file.abs.slice(resolve(root).length + 1)
    if (!recorded.has(relative)) violations.push(`${relative}: migration-owned file is absent from the ledger`)
  }
  return violations
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const root = resolve(import.meta.dirname, '../..')
  const violations = verifyMigration(root)
  if (violations.length) {
    console.error(`verify-migration: ${violations.join('\n')}`)
    process.exit(1)
  }
  console.log('verify-migration: recorded targets, originals, and patches match the migration ledger.')
}
