import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { readMaterials } from '../../../src/foundation/resources/materials.ts'

export function packCli(): string {
  const directory = mkdtempSync(join(tmpdir(), 'bv-tarball-'))
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd: resolve(import.meta.dirname, '../../..'), stdio: 'pipe' })
  const files = readdirSync(directory).filter(file => file.endsWith('.tgz'))
  if (files.length !== 1) throw new Error(`expected one CLI tarball in ${directory}`)
  return join(directory, files[0]!)
}

/** Materialize host-path resources only inside acceptance fixtures. */
export function materialFixture(): string {
  const directory = mkdtempSync(join(tmpdir(), 'bv-material-fixture-'))
  for (const [path, bytes] of readMaterials(resolve(import.meta.dirname, '../../..'))) {
    mkdirSync(dirname(join(directory, path)), { recursive: true })
    writeFileSync(join(directory, path), bytes)
  }
  for (const name of ['LICENSE', 'NOTICE']) writeFileSync(join(directory, name), readFileSync(resolve(import.meta.dirname, '../../..', name)))
  return directory
}
