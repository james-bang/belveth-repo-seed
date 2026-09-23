/** Acceptance installs the packed artifact; no tool source or workspace dependencies enter hosts. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

export function packLegacy(): string {
  const directory = mkdtempSync(join(tmpdir(), 'legacy-tarball-'))
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd: resolve(import.meta.dirname, '../..'), stdio: 'pipe' })
  const files = readdirSync(directory).filter(file => file.endsWith('.tgz'))
  if (files.length !== 1) throw new Error(`expected one legacy tarball in ${directory}`)
  return join(directory, files[0]!)
}

export function installedCommand(name: string): string {
  return name === 'resolve-translation-pairing-conflicts' ? 'bv-legacy merge-translation-pairing --resolve' : `bv-legacy ${name}`
}
