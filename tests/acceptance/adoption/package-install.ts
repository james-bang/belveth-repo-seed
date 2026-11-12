import { execFileSync } from 'node:child_process'
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { noteResources } from '../../../src/modules/notes/resources.ts'
import { readMaterials } from '../../../src/foundation/adoption/materials.ts'

export function packCli(directory: string): string {
  mkdirSync(directory, { recursive: true })
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd: resolve(import.meta.dirname, '../../..'), stdio: 'pipe' })
  const files = readdirSync(directory).filter(file => file.endsWith('.tgz'))
  if (files.length !== 1) throw new Error(`expected one CLI tarball in ${directory}`)
  return join(directory, files[0]!)
}

/** Materialize host-path resources only inside acceptance fixtures. */
export function materialFixture(directory: string, checks: readonly string[]): string {
  mkdirSync(directory, { recursive: true })
  for (const [path, bytes] of new Map([...readMaterials(resolve(import.meta.dirname, '../../..'), checks), ...(checks.includes('notes') ? noteResources(directory) : [])])) {
    mkdirSync(dirname(join(directory, path)), { recursive: true })
    writeFileSync(join(directory, path), bytes)
  }
  for (const name of ['LICENSE', 'NOTICE']) writeFileSync(join(directory, name), readFileSync(resolve(import.meta.dirname, '../../..', name)))
  return directory
}
