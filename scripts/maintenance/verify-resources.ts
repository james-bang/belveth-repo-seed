/** Check the actual delivered tree, shared documentation and i18n resources, and the repository shared aliases. */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, lstatSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { readMaterials } from '../../packages/repo-seed/src/foundation/adoption/materials.ts'
import { checkLinks } from '../../packages/repo-seed/src/foundation/checks/docs/verify-md-links.ts'
import { checkTranslationPrompt } from '../../packages/repo-seed/src/foundation/i18n/verify-translation-prompt.ts'
import { checkPairing } from '../../packages/repo-seed/src/foundation/i18n/verify-translation-pairing.ts'

const packageRoot = resolve(import.meta.dirname, '../../packages/repo-seed')
const repository = resolve(packageRoot, '../..')
for (const path of ['.agents', '.agents/notes']) {
  assert.ok(lstatSync(join(repository, path)).isDirectory(), `${path} must remain a real host directory`)
}
assert.ok(lstatSync(join(repository, '.agents/repo-seed-config.yml')).isFile(), 'Host configuration must remain a regular file')
for (const name of ['references', 'skills']) {
  const alias = join(repository, '.agents', name)
  assert.ok(lstatSync(alias).isSymbolicLink(), `Shared alias .agents/${name} must be a symlink`)
  assert.equal(readlinkSync(alias), `../packages/repo-seed/assets/${name}`, `Shared alias .agents/${name} has the wrong target`)
  assert.equal(realpathSync(alias), join(packageRoot, 'assets', name), `Shared alias .agents/${name} must resolve to its source`)
}
const root = mkdtempSync(join(tmpdir(), 'bv-resource-check-'))
try {
  for (const [path, bytes] of readMaterials(packageRoot)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), bytes)
  }
  mkdirSync(join(root, 'node_modules/@belveth'), { recursive: true })
  symlinkSync(resolve(import.meta.dirname, '../../packages/repo-seed'), join(root, 'node_modules/@belveth/repo-seed'), 'dir')
  writeFileSync(join(root, 'AGENTS.md'), '# Host entry\n\nUse the adopted documentation rules.\n')
  for (const result of [checkLinks(root), checkPairing(root), checkTranslationPrompt(root, packageRoot)]) {
    assert.equal(result.status, 'passed', JSON.stringify(result.diagnostics))
    assert.ok(result.fileCount! > 0, 'resource validation must inspect actual files')
  }
  console.log('Resource links, bilingual delivery and the delivered translation prompt are complete.')
} finally {
  rmSync(root, { recursive: true, force: true })
}
