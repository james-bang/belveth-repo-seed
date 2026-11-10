/** Exercise the installed executable from outside the host and protect package/host boundaries. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { packCli } from './adoption/package-install.ts'

const seed = resolve(import.meta.dirname, '..')
const directory = mkdtempSync(join(tmpdir(), 'bv-install-'))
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
  const tarball = packCli()
  run('npm installs tarball without build scripts', installer, ['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', tarball])
  const pkg = join(installer, 'node_modules/@belveth/repo-seed')
  const cli = join(pkg, 'dist/cli.js')
  const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))
  assert.equal(manifest.name, '@belveth/repo-seed')
  assert.deepEqual(manifest.bin, { 'repo-seed': 'dist/cli.js' })
  assert.ok(!existsSync(join(installer, 'node_modules/.bin/bv')))
  assert.ok(!existsSync(join(installer, 'node_modules/@belveth/cli')))
  run('npm-installed executable entry works', installer, [join(installer, 'node_modules/.bin/repo-seed'), '--help'], 0, 'lint')
  run('npm-installed init entry works', installer, [join(installer, 'node_modules/.bin/repo-seed'), 'init', '--help'], 0, '--dry-run')
  run('npm-installed retired seed command fails', installer, [join(installer, 'node_modules/.bin/repo-seed'), 'seed'], 2, 'unknown command')
  const packagedSource = inventory(join(pkg, 'src'))
  assert.ok(Object.keys(packagedSource).every(path => !/\.(spec|test)\.ts$/.test(path)), 'package source contains test-only files')
  assert.ok(!existsSync(join(pkg, 'tests')), 'repository tests must not ship')
  assert.ok(!existsSync(join(pkg, 'src/i18n/test-fixture-cleanup.ts')), 'test cleanup must not ship')
  assert.ok(!existsSync(join(pkg, 'src/i18n/snapshots')), 'golden test snapshots must not ship')
  assert.deepEqual(inventory(join(pkg, 'assets')), inventory(join(seed, 'assets')), 'tarball omitted or changed a resource')
  assert.deepEqual(packagedSource, inventory(join(seed, 'src')), 'tarball omitted or changed corresponding source')
  assert.ok(existsSync(join(pkg, 'src/wiki/lint.ts')))
  assert.ok(!existsSync(join(pkg, 'src/upstream')))
  assert.ok(!existsSync(join(pkg, 'src/wiki-lint.ts')))
  assert.ok(!existsSync(join(pkg, 'src/markdown-config.ts')))
  assert.ok(existsSync(join(pkg, 'licenses/DSH-MIT.txt')))
  assert.ok(existsSync(join(pkg, 'assets/.agents/config/docs/markdown-scope.manifest.json')))
  const before = inventory(pkg)
  const minimal = join(directory, 'existing documents')
  mkdirSync(minimal)
  run('install quick-start package in the host', minimal, ['npm', 'install', '--save-dev', '--no-audit', '--no-fund', tarball])
  mkdirSync(join(minimal, '.agents/config'), { recursive: true })
  writeFileSync(join(minimal, '.agents/config/config.yml'), 'checks: [docs]\n')
  const existingReadme = '# Existing project\n\nExisting single-language documentation.\n'
  writeFileSync(join(minimal, 'README.md'), existingReadme)
  const minimalRun = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, minimal, ['npx', '--no-install', 'repo-seed', ...args], expected, diagnostic)
  minimalRun('quick-start dry run', ['init', '--dry-run'])
  assert.ok(!existsSync(join(minimal, 'docs')))
  minimalRun('quick-start seed', ['init'])
  const entry = readFileSync(join(pkg, 'README.md'), 'utf8').match(/```markdown\n([\s\S]*?)\n```/)?.[1]
  assert.ok(entry, 'quick start must contain the host instruction block')
  const hostRules = '# Host instructions\n\nPreserve the project rules.\n\n' + entry + '\n'
  writeFileSync(join(minimal, 'AGENTS.md'), hostRules)
  minimalRun('quick-start first lint', ['lint'])
  assert.equal(readFileSync(join(minimal, 'README.md'), 'utf8'), existingReadme)
  for (const path of ['.git', 'wiki', '.agents/notes', 'README.zh.md']) assert.ok(!existsSync(join(minimal, path)), `minimal adoption unexpectedly created ${path}`)
  writeFileSync(join(minimal, 'README.md'), existingReadme + '\n[Broken](missing-guide.md)\n')
  const located = JSON.parse(minimalRun('quick-start maintenance identifies the file', ['lint', 'README.md', '--json'], 1))
  assert.ok(located.diagnostics.some((d: {file: string; code: string}) => d.file === 'README.md' && d.code === 'target'))
  writeFileSync(join(minimal, 'README.md'), existingReadme)
  minimalRun('quick-start repaired document', ['lint', 'README.md'])
  minimalRun('quick-start repeat seed', ['init'])
  assert.equal(readFileSync(join(minimal, 'AGENTS.md'), 'utf8'), hostRules)
  assert.equal(readFileSync(join(minimal, 'README.md'), 'utf8'), existingReadme)
  const invoke = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, directory, [process.execPath, cli, '--project', host, ...args], expected, diagnostic)
  invoke('help lists installed commands', ['--help'], 0, 'notes')
  invoke('unknown command fails', ['missing-command'], 2, 'unknown command')
  run('missing project argument fails', directory, [process.execPath, cli, '--project'], 2, 'argument missing')
  write('.agents/config/config.yml', 'checks: [docs]\n')
  invoke('missing declared scope fails', ['lint'], 2, 'markdown-scope.manifest.json')
  write('.agents/config/docs/doc-budgets.manifest.json', '{}\n')
  write('.agents/config/docs/markdown-scope.manifest.json', JSON.stringify({ include: ['README*.md'], ignore: [] }))
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  write('README.zh.md', '# 宿主\n\n[English](README.md) | 中文\n\n正文。\n')
  invoke('external invocation checks selected host', ['lint'])
  write('README.md', readFileSync(join(host, 'README.md'), 'utf8') + '\n[Broken](missing.md)\n')
  invoke('host broken link is diagnosed', ['lint'], 1, 'missing.md')
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  write('.agents/config/i18n/translation-pairing.manifest.json', JSON.stringify({ include: ['README.md'], ignore: [], excluded: [] }))
  write('README.i18n.yaml', ['README.md', 'README.zh.md'].map(name => {
    const body = readFileSync(join(host, name));
    return `${name}: ${createHash('sha1').update(`blob ${body.length}\0`).update(body).digest('hex')}`
  }).join('\n') + '\n')
  invoke('read-only pairing works without Git', ['i18n', 'check', 'README.md'])
  run('initialize host Git', host, ['git', 'init', '--object-format=sha1', '-b', 'main'])
  run('author', host, ['git', 'config', 'user.name', 'Legacy acceptance'])
  run('email', host, ['git', 'config', 'user.email', 'legacy@example.invalid'])
  write('.agents/config/i18n/translation-pairing.manifest.json', JSON.stringify({ include: ['README.md'], ignore: [], excluded: [] }))
  invoke('explicit write records host pair', ['i18n', 'confirm', 'README.md'])
  invoke('read host pair', ['i18n', 'check', 'README.md'])
  run('stage host', host, ['git', 'add', '.'])
  run('commit recoverable baseline', host, ['git', 'commit', '-m', 'host baseline'])
  invoke('index input is the host index', ['i18n', 'check', '--cached', 'README.md'])
  const worktree = join(directory, 'linked worktree')
  run('create linked worktree', host, ['git', 'worktree', 'add', '-b', 'linked', worktree])
  run('linked worktree Git lookup', directory, [process.execPath, cli, '--project', worktree, 'i18n', 'check', 'README.md'])
  run('Git subdirectory is rejected', directory, [process.execPath, cli, '--project', join(host, '.agents/config'), 'i18n', 'check', '--cached'], 2, 'worktree root')
  // The target is supplied explicitly even when the caller is inside another Git repository.
  run('different caller Git does not capture target writes', seed, [process.execPath, cli, '--project', worktree, 'i18n', 'confirm', 'README.md'])
  const full = join(directory, 'default host')
  mkdirSync(full)
  symlinkSync(join(installer, 'node_modules'), join(full, 'node_modules'), 'dir')
  const fullRun = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, directory, [process.execPath, cli, '--project', full, ...args], expected, diagnostic)
  const beforeDry = inventory(full)
  fullRun('default seed dry run', ['init', '--pack', 'codebase-wiki', '--dry-run'])
  assert.deepEqual(inventory(full), beforeDry)
  fullRun('default seed installs fixed resources', ['init', '--pack', 'codebase-wiki'])
  assert.ok(!existsSync(join(full, 'AGENTS.md')), 'seed must not author the project entry')
  writeFileSync(join(full, 'AGENTS.md'), '# Host rules\n\nUse [documentation rules](docs/AGENTS.md).\n')
  writeFileSync(join(full, '.gitignore'), 'node_modules/\n')
  run('initialize full host', full, ['git', 'init', '-b', 'main'])
  run('full host author', full, ['git', 'config', 'user.name', 'CLI acceptance'])
  run('full host email', full, ['git', 'config', 'user.email', 'cli@example.invalid'])
  run('stage full host', full, ['git', 'add', '.'])
  run('commit full host', full, ['git', 'commit', '-m', 'adopt resources'])
  const initial = inventory(full)
  const aggregate = JSON.parse(fullRun('default host aggregate', ['lint', '--json']))
  assert.ok(aggregate.ran.includes('note-archive'))
  assert.ok(aggregate.ran.includes('translation-pairing'))
  assert.ok(aggregate.fileCount > 10)
  const fullInstructions = readFileSync(join(full, 'AGENTS.md'))
  try {
    writeFileSync(join(full, 'AGENTS.md'), fullInstructions.toString() + '\n[Broken instruction route](missing-instruction-target.md)\n')
    const brokenEntry = JSON.parse(fullRun('root instructions are covered by installed document checks', ['lint', '--json'], 1))
    assert.ok(brokenEntry.diagnostics.some((diagnostic: { file: string; message: string }) => diagnostic.file === 'AGENTS.md' && diagnostic.message.includes('missing-instruction-target.md')))
  } finally {
    writeFileSync(join(full, 'AGENTS.md'), fullInstructions)
  }
  fullRun('host translation prompt uses installed fixtures', ['i18n', 'check-prompt'])
  const promptSnapshot = fullRun('installed prompt snapshot uses packaged runtime examples', ['i18n', 'check-prompt', '--snapshot'])
  assert.equal(promptSnapshot, readFileSync(join(seed, 'tests/i18n/snapshots/translation-prompt-v4/request-response.expected.json'), 'utf8'))
  fullRun('read-only current corpus status', ['i18n', 'check', '--list'])
  fullRun('explicit archive baseline', ['lint', '--base', 'HEAD'])
  assert.deepEqual(inventory(full), initial, 'read-only checks changed files, index or refs')
  fullRun('repeated seed preserves host', ['init', '--pack', 'codebase-wiki'])
  assert.deepEqual(inventory(full), initial)
  fullRun('seal requires baseline', ['notes', 'seal'], 2, '--base')
  fullRun('invalid archive baseline is execution failure', ['notes', 'seal', '--base', 'missing-ref'], 2, 'cannot read baseline')
  fullRun('empty archive seal', ['notes', 'seal', '--base', 'HEAD'])
  writeFileSync(join(full, '.agents/config/config.yml'), 'checks: [docs, i18n]\n')
  writeFileSync(join(full, 'docs/i18n/README.md'), readFileSync(join(full, 'docs/i18n/README.md'), 'utf8') + '\n[Broken](missing-target.md)\n')
  rmSync(join(full, '.agents/config/i18n/translation-pairing.manifest.json'))
  const partial = JSON.parse(fullRun('execution failure preserves independent findings', ['lint', '--json'], 2))
  assert.ok(partial.diagnostics.some((d: {message:string}) => d.message.includes('missing-target.md')))
  assert.ok(partial.failures.length > 0)
  assert.deepEqual(inventory(pkg), before, 'runtime modified the installed package')
  assert.ok(!readdirSync(pkg).includes('migration'))
  assert.ok(!readdirSync(join(pkg, 'assets/.agents/notes')).includes('proposed'))
  assert.ok(!existsSync(join(host, 'scripts')), 'legacy checks must not require a host scripts directory')
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, '.artifacts/integration-acceptance.json'), JSON.stringify({ complete, node: process.version, directory, results }, null, 2) + '\n')
  if (complete) rmSync(directory, { recursive: true })
  else console.error(`Failed package fixture retained: ${directory}`)
}
