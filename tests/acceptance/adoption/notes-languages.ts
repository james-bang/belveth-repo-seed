import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { packCli } from './package-install.ts'

const scratch = mkdtempSync(join(tmpdir(), 'seed-notes-languages-'))
try {
  const tarball = process.env.SEED_ACCEPTANCE_TARBALL || packCli(scratch)
  const statuses = await Promise.all(['zh', 'en'].map(language => new Promise<number>(resolve => {
    const child = spawn(process.execPath, [join(import.meta.dirname, 'notes-acceptance.ts')], {
      stdio: 'inherit',
      env: { ...process.env, SEED_ACCEPTANCE_TARBALL: tarball, LEGACY_NOTES_LANGUAGE: language },
    })
    child.on('error', error => console.error(error.message))
    child.once('close', code => resolve(code ?? 1))
  })))
  process.exitCode = statuses.find(code => code !== 0) ?? 0
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
