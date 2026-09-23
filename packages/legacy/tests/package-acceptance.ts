/** Exercise the installed executable from outside the host and protect package/host boundaries. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { packLegacy } from './adoption/package-install.ts'

const seed = resolve(import.meta.dirname, '..')
const directory = mkdtempSync(join(tmpdir(), 'legacy-install-'))
const host = join(directory, 'host with spaces')
const installer = join(directory, 'tools')
const results: { label: string; status: number | null; output: string }[] = []
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' }
let complete = false
function run(label: string, cwd: string, command: string[], expected = 0, diagnostic?: string): string {
  const result = spawnSync(command[0]!, command.slice(1), { cwd, env, encoding: 'utf8' })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ label, status: result.status, output })
  assert.equal(result.status, expected, `${label}: ${output}`)
  if (diagnostic) assert.ok(output.includes(diagnostic), `${label}: ${output}`)
  return result.stdout
}
function write(path: string, content: string): void {
  mkdirSync(dirname(join(host, path)), { recursive: true })
  writeFileSync(join(host, path), content)
}
function inventory(directory: string): Record<string, string> {
  const hashes: Record<string, string> = {}
  function visit(path: string): void {
    for (const entry of readdirSync(join(directory, path), { withFileTypes: true })) {
      const next = path ? `${path}/${entry.name}` : entry.name
      if (entry.isDirectory()) visit(next)
      else if (entry.isFile()) hashes[next] = createHash('sha256').update(readFileSync(join(directory, next))).digest('hex')
    }
  }
  visit('')
  return hashes
}
try {
  mkdirSync(host); mkdirSync(installer)
  const tarball = packLegacy()
  run('npm installs tarball without build scripts', installer, ['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', tarball])
  const pkg = join(installer, 'node_modules/@belveth/legacy')
  const cli = join(pkg, 'dist/cli.js')
  run('npm-installed executable entry works', installer, [join(installer, 'node_modules/.bin/bv-legacy'), '--help'], 0, 'verify-md-links')
  assert.deepEqual(inventory(join(pkg, 'materials')), inventory(join(seed, 'materials')), 'tarball omitted or changed a manual adoption material')
  const notesRecord = readFileSync(join(pkg, 'materials/.agents/notes/README.i18n.yaml'), 'utf8')
  assert.ok(notesRecord.includes('bv-legacy verify-translation-pairing --write .agents/notes/README.md'), 'delivered pairing command must name the host copy')
  assert.ok(!notesRecord.includes('packages/legacy/'), 'delivered pairing command leaks the source checkout')
  const notesRules = readFileSync(join(pkg, 'materials/.agents/notes/README.md'), 'utf8')
  assert.ok(notesRules.includes('../../node_modules/@belveth/legacy/scripts/notes/agent-note-tree.ts'), 'classification source link must address the installed tool')
  assert.ok(existsSync(join(pkg, 'materials/.belveth/legacy/markdown-scope.manifest.json')))
  const before = inventory(pkg)
  const invoke = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, directory, [process.execPath, cli, '--project', host, ...args], expected, diagnostic)
  invoke('help lists installed commands', ['--help'], 0, 'verify-archived-agent-notes')
  invoke('unknown command fails', ['missing-command'], 2, 'unknown command')
  run('missing project argument fails', directory, [process.execPath, cli, '--project'], 2, 'requires a directory')
  invoke('missing host configuration fails', ['verify-md-links'], 1, 'markdown-scope.manifest.json')
  write('.belveth/legacy/markdown-scope.manifest.json', JSON.stringify({ include: ['README*.md'], ignore: [] }))
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  write('README.zh.md', '# 宿主\n\n[English](README.md) | 中文\n\n正文。\n')
  invoke('external invocation checks selected host', ['verify-md-links'])
  write('README.md', readFileSync(join(host, 'README.md'), 'utf8') + '\n[Broken](missing.md)\n')
  invoke('host broken link is diagnosed', ['verify-md-links'], 1, 'missing.md')
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  write('.belveth/legacy/translation-pairing.manifest.json', JSON.stringify({ include: ['README.md'], ignore: [], excluded: [] }))
  write('README.i18n.yaml', ['README.md', 'README.zh.md'].map(name => {
    const body = readFileSync(join(host, name));
    return `${name}: ${createHash('sha1').update(`blob ${body.length}\0`).update(body).digest('hex')}`
  }).join('\n') + '\n')
  invoke('read-only pairing works without Git', ['verify-translation-pairing', 'README.md'])
  run('initialize host Git', host, ['git', 'init', '--object-format=sha1', '-b', 'main'])
  run('author', host, ['git', 'config', 'user.name', 'Legacy acceptance'])
  run('email', host, ['git', 'config', 'user.email', 'legacy@example.invalid'])
  write('.belveth/legacy/translation-pairing.manifest.json', JSON.stringify({ include: ['README.md'], ignore: [], excluded: [] }))
  invoke('explicit write records host pair', ['verify-translation-pairing', '--write', 'README.md'])
  invoke('read host pair', ['verify-translation-pairing', 'README.md'])
  run('stage host', host, ['git', 'add', '.'])
  run('commit recoverable baseline', host, ['git', 'commit', '-m', 'host baseline'])
  invoke('index input is the host index', ['verify-translation-pairing', '--cached', 'README.md'])
  const worktree = join(directory, 'linked worktree')
  run('create linked worktree', host, ['git', 'worktree', 'add', '-b', 'linked', worktree])
  run('linked worktree Git lookup', directory, [process.execPath, cli, '--project', worktree, 'verify-translation-pairing', 'README.md'])
  run('Git subdirectory is rejected', directory, [process.execPath, cli, '--project', join(host, '.belveth'), 'verify-translation-pairing', '--cached'], 2, 'worktree root')
  // The target is supplied explicitly even when the caller is inside another Git repository.
  run('different caller Git does not capture target writes', seed, [process.execPath, cli, '--project', worktree, 'verify-translation-pairing', '--write', 'README.md'])
  assert.deepEqual(inventory(pkg), before, 'runtime modified the installed package')
  assert.ok(!readdirSync(pkg).includes('migration'))
  assert.ok(!readdirSync(join(pkg, 'materials/.agents/notes')).includes('proposed'))
  assert.ok(!existsSync(join(host, 'scripts')), 'legacy checks must not require a host scripts directory')
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, '.artifacts/package-acceptance.json'), JSON.stringify({ complete, node: process.version, directory, results }, null, 2) + '\n')
  if (complete) rmSync(directory, { recursive: true })
  else console.error(`Failed package fixture retained: ${directory}`)
}
