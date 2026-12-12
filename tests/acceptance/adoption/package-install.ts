import { execFileSync } from 'node:child_process'
import { copyFileSync, readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { initialResources, staticProjection } from '../../../cli/delivery.ts'
import { builtins } from '../../../cli/builtins.ts'
import { initialConfiguration } from '../../../modules/adoption/src/plan.ts'

export function packCli(directory: string): string {
  mkdirSync(directory, { recursive: true })
  const shared = process.env.SEED_ACCEPTANCE_TARBALL
  if (shared) {
    const tarball = join(directory, basename(shared))
    copyFileSync(shared, tarball)
    return tarball
  }
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd: resolve(import.meta.dirname, '../../..'), stdio: ['ignore', 'pipe', 'pipe'] })
  const files = readdirSync(directory).filter(file => file.endsWith('.tgz'))
  if (files.length !== 1) throw new Error(`expected one CLI tarball in ${directory}`)
  return join(directory, files[0]!)
}

/** Materialize host-path resources only inside acceptance fixtures. */
export function materialFixture(directory: string, checks: readonly string[]): string {
  mkdirSync(directory, { recursive: true })
  const root = resolve(import.meta.dirname, '../../..')
  const config = { checks: [...checks] }
  const { files, documentPatterns } = staticProjection(directory, root, config)
  const resources = initialResources(directory, config, files, initialConfiguration(config, true, documentPatterns, builtins))
  for (const [path, bytes] of resources) {
    mkdirSync(dirname(join(directory, path)), { recursive: true })
    writeFileSync(join(directory, path), bytes)
  }
  for (const name of ['LICENSE', 'NOTICE']) writeFileSync(join(directory, name), readFileSync(resolve(import.meta.dirname, '../../..', name)))
  return directory
}
