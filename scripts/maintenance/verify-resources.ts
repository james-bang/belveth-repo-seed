/** Check delivered resources and this repository's shared aliases and generated entry. */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, lstatSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { parse, stringify } from 'yaml'
import { hostGuidance } from '../../cli/builtins.ts'
import { readMaterials } from '../../cli/delivery.ts'
import { ENTRY_PATH, ENTRY_START, planAgentEntry } from '../../foundation/src/adoption/agent-entry.ts'
import { checkLinks } from '../../foundation/src/checks/docs/verify-md-links.ts'
import { parseMarkdown } from '../../foundation/src/formats/markdown.ts'
import { checkTranslationPrompt } from '../../foundation/src/i18n/verify-translation-prompt.ts'
import { checkPairing } from '../../foundation/src/i18n/verify-translation-pairing.ts'
import { requireConfiguration } from '../../foundation/src/workspace/config.ts'

const packageRoot = resolve(import.meta.dirname, '../..')
const repository = packageRoot
for (const path of ['.agents', '.agents/notes']) {
  assert.ok(lstatSync(join(repository, path)).isDirectory(), `${path} must remain a real host directory`)
}
assert.ok(lstatSync(join(repository, '.agents/repo-seed-config.yml')).isFile(), 'Host configuration must remain a regular file')
const { checks, ...configuration } = requireConfiguration(repository)
assert.ok(Array.isArray(checks) && checks.every(check => typeof check === 'string'), 'Repository checks must be a list of capability names')
const { rootInstructions } = hostGuidance(repository, packageRoot, { ...configuration, checks })
const instructions = readFileSync(join(repository, ENTRY_PATH))
const hasMarkedEntry = parseMarkdown(instructions.toString('utf8')).children.some(node => node.type === 'html' && node.value === ENTRY_START)
const { entry } = planAgentEntry(instructions, rootInstructions.snippet)
assert.ok(hasMarkedEntry && entry.action === 'preserve', 'AGENTS.md must contain the current marked Repo Seed entry. Inspect the expected instructions with node dist/cli.js init --dry-run --json.')

for (const group of ['references', 'skills']) {
  const directory = join(repository, '.agents', group)
  const entries = ['foundation/assets', 'modules/notes/assets'].flatMap(base =>
    readdirSync(join(repository, base, group)).map(name => ({ name, source: join(base, group, name) })))
  assert.deepEqual(readdirSync(directory).sort(), entries.map(entry => entry.name).sort(), 'Shared alias inventory')
  for (const { name, source } of entries) {
    const alias = join(directory, name)
    assert.ok(lstatSync(alias).isSymbolicLink(), `Shared alias ${alias} must be a symlink`)
    assert.equal(readlinkSync(alias), '../../' + source, `Shared alias ${alias} has the wrong target`)
    assert.equal(realpathSync(alias), join(repository, source))
  }
}
const root = mkdtempSync(join(tmpdir(), 'bv-resource-check-'))
try {
  for (const [path, bytes] of readMaterials(packageRoot, ['docs', 'notes', 'i18n'])) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), bytes)
  }
  const configPath = join(root, '.agents/repo-seed-config.yml')
  const configuration = parse(readFileSync(configPath, 'utf8'))
  configuration.checks = ['docs', 'notes', 'i18n']
  writeFileSync(configPath, stringify(configuration))
  mkdirSync(join(root, 'node_modules/@belveth'), { recursive: true })
  symlinkSync(resolve(import.meta.dirname, '../..'), join(root, 'node_modules/@belveth/repo-seed'), 'dir')
  writeFileSync(join(root, 'AGENTS.md'), '# Host entry\n\nUse the adopted documentation rules.\n')
  for (const result of [checkLinks(root), checkPairing(root), checkTranslationPrompt(root, packageRoot)]) {
    assert.equal(result.status, 'passed', JSON.stringify(result.diagnostics))
    assert.ok(result.fileCount! > 0, 'resource validation must inspect actual files')
  }
  console.log('The repository entry matches init. Resource links, bilingual delivery and the delivered translation prompt are complete.')
} finally {
  rmSync(root, { recursive: true, force: true })
}
