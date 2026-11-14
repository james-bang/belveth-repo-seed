import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join, resolve } from 'node:path'
import { test } from 'node:test'
import { writeReport } from './report.ts'

test('report publication replaces complete JSON and removes failed temporary writes', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed-report-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const file = join(root, 'report.json')
  writeReport(file, { status: 'passed' })
  writeReport(file, { status: 'failed' })
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).status, 'failed')
  assert.deepEqual(readdirSync(root), ['report.json'])
  mkdirSync(join(root, 'conflict'))
  assert.throws(() => writeReport(join(root, 'conflict'), { status: 'passed' }))
  assert.deepEqual(readdirSync(root).sort(), ['conflict', 'report.json'])
})

for (const [entry, report, workspace] of [
  ['package.ts', 'package-acceptance.json', 'directory'],
  ['adoption/acceptance.ts', 'adoption-acceptance.json', 'temporary'],
  ['adoption/notes-acceptance.ts', 'notes-acceptance.json', 'workspace'],
] as const) {
  for (const mode of entry === 'package.ts' ? ['pack'] : entry === 'adoption/acceptance.ts' ? ['pack', 'materials', 'manifest'] : ['pack', 'materials']) {
    test(entry + ' retains ' + mode + ' initialization failure and its report', t => {
      const root = mkdtempSync(join(tmpdir(), 'seed-initialization-'))
      t.after(() => rmSync(root, { recursive: true, force: true }))
      const acceptance = join(root, 'tests/acceptance')
      cpSync(import.meta.dirname, acceptance, { recursive: true })
      for (const directory of ['src', 'cli', 'modules']) symlinkSync(resolve(directory), join(root, directory), 'dir')
      mkdirSync(join(root, 'foundation'))
      symlinkSync(resolve('foundation/src'), join(root, 'foundation/src'), 'dir')
      symlinkSync(resolve(import.meta.dirname, '../helpers'), join(root, 'tests/helpers'), 'dir')
      symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(root, 'node_modules'), 'dir')
      writeFileSync(join(root, 'package.json'), '{"type":"module"}\n')
      for (const args of [['init', '-q'], ['-c', 'user.name=Acceptance', '-c', 'user.email=acceptance@invalid', 'commit', '--allow-empty', '-qm', 'baseline']]) {
        const git = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
        assert.equal(git.status, 0, git.stderr)
      }
      if (mode === 'manifest') rmSync(join(acceptance, 'adoption/fixtures/materials.json'))
      const bin = join(root, 'bin')
      mkdirSync(bin)
      writeFileSync(join(bin, 'pnpm'), [
        '#!/usr/bin/env node',
        "import { writeFileSync } from 'node:fs';",
        "import { join } from 'node:path';",
        mode === 'pack' ? "console.error('packaging stopped'); process.exit(7);" : "writeFileSync(join(process.argv.at(-1), 'fixture.tgz'), 'fixture');",
      ].join('\n'), { mode: 0o755 })
      const result = spawnSync(process.execPath, ['--import', 'tsx', join(acceptance, entry)], {
        cwd: root, encoding: 'utf8',
        env: { ...process.env, PATH: bin + delimiter + process.env.PATH },
      })
      assert.notEqual(result.status, 0, result.stdout + result.stderr)
      const output = JSON.parse(readFileSync(join(root, '.artifacts', report), 'utf8'))
      t.after(() => rmSync(output[workspace], { recursive: true, force: true }))
      assert.equal(output.complete, false)
      if (mode === 'manifest') assert.equal(output.manifestHash, null)
      assert.match(output.commit, /^[0-9a-f]{40}$/)
      assert.ok(existsSync(output[workspace]), 'failed workspace must remain available')
      assert.match(result.stderr, /retained/)
    })
  }
}
