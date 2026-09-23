/** Check active OpenKnowledge adaptations and preserve completed migration evidence. */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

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
  historicalFiles: MigrationFile[]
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
  for (const file of manifest.files) {
    check(file.target, file.targetHash)
    if (file.original !== null) check(file.original, file.originalHash!)
    if (file.patch !== null) check(file.patch, file.patchHash!)
    if (!file.change) violations.push(`${file.target}: missing change record`)
  }
  // Historical target hashes describe the completed import, not today's implementation.
  for (const file of manifest.historicalFiles) {
    if (file.original !== null) check(file.original, file.originalHash!)
    if (file.patch !== null) check(file.patch, file.patchHash!)
  }
  for (const reference of manifest.references) check(reference.path, reference.hash)
  return violations
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const root = resolve(import.meta.dirname, '../..')
  const violations = verifyMigration(root)
  if (violations.length) {
    console.error(`verify-migration: ${violations.join('\n')}`)
    process.exit(1)
  }
  console.log('verify-migration: active targets and preserved historical evidence match the migration ledger.')
}
