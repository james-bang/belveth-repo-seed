import { execFileSync } from 'node:child_process'
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { initialResources, staticProjection } from '../../../cli/delivery.ts'
import { CONFIG_PATH } from '../../../foundation/src/workspace/config.ts'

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
  const root = resolve(import.meta.dirname, '../../..')
  const config = { checks: [...checks] }
  const { files, materials } = staticProjection(directory, root, config)
  const resources = initialResources(directory, config, files, materials.get(CONFIG_PATH)!.toString('utf8'))
  for (const [path, bytes] of resources) {
    mkdirSync(dirname(join(directory, path)), { recursive: true })
    writeFileSync(join(directory, path), bytes)
  }
  for (const name of ['LICENSE', 'NOTICE']) writeFileSync(join(directory, name), readFileSync(resolve(import.meta.dirname, '../../..', name)))
  return directory
}
