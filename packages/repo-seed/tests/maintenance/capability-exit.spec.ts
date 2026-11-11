import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { extendArchiveManifest, renderArchiveManifest } from '../../src/modules/notes/archived-agent-notes.ts'
import { gitBlobHash } from '../../src/foundation/workspace/git.ts'
import { verifyCapabilityExit } from '../../../../scripts/maintenance/capability-exit.ts'

const seedRoot = resolve(import.meta.dirname, '../..')
const cli = resolve(import.meta.dirname, '../../../../scripts/maintenance/verify-capabilities.ts')
const roots: string[] = []
const archive = '.agents/notes/archived'
const noteBase = '2026-09-20-history'
const protectedSet = ['foundation', 'notes']

afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })

function snapshot(root: string): Record<string, string> {
  const result: Record<string, string> = {}
  function walk(directory: string): void {
    for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
      const path = directory ? `${directory}/${entry.name}` : entry.name
      if (entry.isDirectory()) walk(path)
      else result[path] = createHash('sha256').update(readFileSync(join(root, path))).digest('hex')
    }
  }
  walk('')
  return result
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'capability-exit-'))
  roots.push(root)
  function write(path: string, content: string | Buffer): void {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  function git(...args: string[]): string {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
    expect(result.error).toBeUndefined()
    expect(result.status, result.stderr).toBe(0)
    return result.stdout.trim()
  }
  function commit(): string {
    git('add', '.')
    git('-c', 'user.name=Exit fixture', '-c', 'user.email=exit@example.invalid', '-c', 'core.hooksPath=/dev/null', 'commit', '--no-gpg-sign', '-qm', 'host checkpoint')
    return git('rev-parse', 'HEAD')
  }
  git('init', '-q')
  write('business.txt', 'Preserved host content.\n')
  const base = commit()
  function verify(retain: string[] = [], baseline = base, host = root): string[] {
    const before = snapshot(root)
    const errors = verifyCapabilityExit(host, retain, baseline)
    const result = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), cli,
      '--host', host, '--retain', retain.join(','), '--base', baseline], { cwd: seedRoot, encoding: 'utf8' })
    expect(result.error).toBeUndefined()
    expect(result.status, result.stderr || result.stdout).toBe(errors.length ? 1 : 0)
    for (const error of errors) expect(result.stderr).toContain(error)
    expect(snapshot(root), 'preflight must preserve all host bytes, including Git configuration, index and refs').toEqual(before)
    return errors
  }
  function seal(body = 'Historical decision.'): void {
    const source = Buffer.from(`# Agent Note: History\n\nStatus: implemented\nArchived: 2026-09-20\n\nEnglish | [中文](${noteBase}.zh.md)\n\n## Problem\n\n${body}\n`)
    const zh = Buffer.from(`# Agent Note: 历史\n\nStatus: implemented\nArchived: 2026-09-20\n\n[English](${noteBase}.md) | 中文\n\n## 问题\n\n历史决定。\n`)
    const artifacts = new Map([
      [`process/${noteBase}.md`, source],
      [`process/${noteBase}.zh.md`, zh],
      [`process/${noteBase}.i18n.yaml`, Buffer.from(`${noteBase}.md: ${gitBlobHash(source)}\n${noteBase}.zh.md: ${gitBlobHash(zh)}\n`)],
    ])
    write(`${archive}/AGENTS.md`, '# Frozen archive rules\n')
    for (const [path, content] of artifacts) write(`${archive}/${path}`, content)
    write(`${archive}/manifest.json`, renderArchiveManifest(extendArchiveManifest({ version: 1, files: {} }, artifacts).files))
  }
  return { root, write, git, commit, base, verify, seal }
}

test('a host that never adopted Notes may retain nothing without creating a Notes directory', () => {
  expect(fixture().verify()).toEqual([])
})

test('reference rules and an empty current and baseline manifest create no permanent obligation', () => {
  const f = fixture()
  f.write('.agents/notes/implemented/AGENTS.md', '# Reference rules\n')
  f.write(`${archive}/AGENTS.md`, '# Reference rules\n')
  f.write(`${archive}/manifest.json`, renderArchiveManifest({}))
  const base = f.commit()
  expect(f.verify([], base)).toEqual([])
  rmSync(join(f.root, '.agents/notes'), { recursive: true })
  expect(f.verify([], base)).toEqual([])
})

test('Notes protects a valid frozen triplet without i18n before and after a trusted checkpoint', () => {
  const f = fixture(); f.seal()
  expect(f.verify(protectedSet)).toEqual([])
  expect(f.verify(protectedSet, f.commit())).toEqual([])
})

test('retained dependencies are rejected with a chain instead of being added automatically', () => {
  const f = fixture()
  expect(f.verify(['foundation', 'notes'])).toEqual([])
  expect(f.verify(['notes', 'i18n'])).toContain('retained capability notes: missing required dependency notes -> foundation')
  for (const name of ['guide', 'reference', 'testing', 'postmortem', 'missing']) {
    expect(f.verify(['foundation', name])).toContain(`retained capability ${name}: unknown capability`)
  }
})

test.each(['proposed', 'implemented', 'rejected'])('actual %s fragments cannot be hidden by host scan configuration', lifecycle => {
  const f = fixture()
  f.write('.agents/repo-seed-config.yml', JSON.stringify({ i18n: { include: ['docs/**'], ignore: ['.agents/notes/**'], excluded: [] } }))
  for (const suffix of ['md', 'zh.md', 'i18n.yaml']) {
    const path = `.agents/notes/${lifecycle}/process/2026-09-20-fragment.${suffix}`
    f.write(path, 'Remaining record fragment.\n')
    expect(f.verify().join('\n')).toContain(`${path}: active Agent Note artifact requires retained notes and foundation`)
    rmSync(join(f.root, path))
  }
  expect(f.verify()).toEqual([])
})

test('active English Notes can retain Notes without i18n', () => {
  const f = fixture()
  f.write('.agents/notes/implemented/process/2026-09-20-active.md', '# Agent Note: Active\n\nStatus: implemented\n')
  expect(f.verify(protectedSet)).toEqual([])
})

test.each(['zh.md', 'i18n.yaml'])('active %s residue prevents i18n exit regardless of host filters', suffix => {
  const f = fixture()
  const stem = '.agents/notes/implemented/process/2026-09-20-active'
  f.write(stem + '.md', '# Agent Note: Active\n\nStatus: implemented\n')
  f.write(stem + '.' + suffix, 'Retained bilingual material.\n')
  f.write('.agents/repo-seed-config.yml', JSON.stringify({ i18n: { include: [], ignore: ['.agents/notes/**'], excluded: [] } }))
  expect(f.verify(protectedSet).join('\n')).toContain(`${stem}.${suffix}: active bilingual Agent Note artifact requires retained i18n`)
  expect(f.verify([...protectedSet, 'i18n'])).toEqual([])
  rmSync(join(f.root, stem + '.' + suffix))
  expect(f.verify(protectedSet)).toEqual([])
})

test('past active records do not alone create a frozen-history obligation after their lifecycle is resolved', () => {
  const f = fixture()
  const path = '.agents/notes/rejected/process/2026-09-20-obsolete.md'
  f.write(path, '# Resolved rejected record\n')
  const base = f.commit()
  rmSync(join(f.root, path))
  expect(f.verify([], base)).toEqual([])
})

test('frozen history requires Notes and foundation regardless of the declared retained set', () => {
  const f = fixture(); f.seal()
  expect(f.verify().join('\n')).toContain('frozen history requires retained notes and foundation; missing notes, foundation')
})

test('removing both archive and manifest, even in a new commit, cannot erase trusted history', () => {
  const f = fixture(); f.seal()
  const base = f.commit()
  rmSync(join(f.root, archive), { recursive: true })
  f.commit()
  const errors = f.verify([], base).join('\n')
  expect(errors).toContain(`${archive}/manifest.json: required for current or baseline ${base} frozen history`)
  expect(errors).toContain(`${archive}/process/${noteBase}.md: sealed manifest entry is missing (baseline ${base})`)
  expect(errors).toContain('frozen history requires retained notes and foundation')
})

test('committing replacement body, pairing hashes and manifest still fails against the explicit old baseline', () => {
  const f = fixture(); f.seal()
  const base = f.commit()
  f.seal('Forged replacement decision.')
  const forged = f.commit()
  expect(f.verify(protectedSet, base).join('\n')).toContain(`${archive}/process/${noteBase}.md: sealed manifest hash changed (baseline ${base})`)
  // The caller chooses the trusted pre-change commit; the preflight cannot establish that trust itself.
  expect(f.verify(protectedSet, forged)).toEqual([])
})

test('missing archived sidecars report both the incomplete triplet and the missing sealed artifact', () => {
  const f = fixture(); f.seal()
  const base = f.commit()
  rmSync(join(f.root, archive, `process/${noteBase}.i18n.yaml`))
  const errors = f.verify(protectedSet, base).join('\n')
  expect(errors).toContain('incomplete archived triplet')
  expect(errors).toContain(`${archive}/process/${noteBase}.i18n.yaml: sealed artifact is missing`)
})

test('current artifacts cannot become valid by removing only their manifest', () => {
  const f = fixture(); f.seal()
  rmSync(join(f.root, archive, 'manifest.json'))
  const errors = f.verify(protectedSet).join('\n')
  expect(errors).toContain('manifest.json: required')
  expect(errors).toContain(`${archive}/process/${noteBase}.md: archived artifact is not sealed in manifest.json`)
})

test('archive discovery preserves the closed kind tree, including empty invalid directories', () => {
  const f = fixture(); f.seal()
  mkdirSync(join(f.root, archive, 'unexpected'))
  mkdirSync(join(f.root, archive, 'process', 'nested'))
  const errors = f.verify(protectedSet).join('\n')
  expect(errors).toContain(`${archive}/unexpected: unknown Agent Note kind`)
  expect(errors).toContain(`${archive}/process/nested: archived kind directories contain regular files only`)
})

test('baseline artifacts without a manifest cannot certify a host with erased history', () => {
  const f = fixture(); f.seal()
  rmSync(join(f.root, archive, 'manifest.json'))
  const base = f.commit()
  rmSync(join(f.root, archive), { recursive: true })
  expect(f.verify([], base).join('\n')).toContain(`baseline ${base} has archived artifacts but no sealing manifest`)
})

test('malformed current and baseline manifests produce path-specific errors', () => {
  const f = fixture()
  f.write(`${archive}/manifest.json`, '{"version": 2, "files": {}}')
  const base = f.commit()
  const errors = f.verify([], base).join('\n')
  expect(errors).toContain(`${archive}/manifest.json: unsupported manifest version`)
  expect(errors).toContain(`${archive}/manifest.json: cannot read baseline ${base}: unsupported manifest version`)
})

test('host paths must name the actual Git root', () => {
  const f = fixture()
  mkdirSync(join(f.root, 'nested'))
  expect(f.verify([], f.base, join(f.root, 'nested')).join('\n')).toContain(`expected the Git root ${f.root}`)
  const outside = mkdtempSync(join(tmpdir(), 'not-a-host-')); roots.push(outside)
  expect(f.verify([], f.base, outside).join('\n')).toContain('cannot read Git root')
})

test.each(['', 'HEAD', '0'.repeat(40)])('baseline %j cannot silently select current HEAD', base => {
  const f = fixture()
  const errors = f.verify([], base).join('\n')
  expect(errors).toContain('baseline')
  expect(errors).toContain(base.length === 40 ? 'cannot read commit' : 'explicit full pre-change commit SHA')
})

test('the real CLI rejects an omitted retained set or baseline without writing to the host', () => {
  const f = fixture()
  for (const args of [['--host', f.root, '--retain', ''], ['--host', f.root, '--base', f.base]]) {
    const before = snapshot(f.root)
    const result = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), cli, ...args], { cwd: seedRoot, encoding: 'utf8' })
    expect(result.error).toBeUndefined()
    expect(result.status).toBe(1)
    expect(result.stderr).toMatch(/usage|--host.*--retain.*--base/)
    expect(snapshot(f.root)).toEqual(before)
  }
})
