import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { runGit, writeGitBlob } from '../src/git.ts'

test('Git reads the selected root and stores exact binary input without a terminal', t => {
  const root = mkdtempSync(join(tmpdir(), 'seed-git-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
  git('init', '-q', '--object-format=sha1')
  assert.deepEqual(runGit(root, ['rev-parse', '--show-toplevel'], 'root'), git('rev-parse', '--show-toplevel'))
  for (const bytes of [Buffer.alloc(0), Buffer.alloc(128 * 1024, Buffer.from([0, 255, 13, 10]))]) {
    const oid = writeGitBlob(root, bytes)
    assert.deepEqual(git('cat-file', 'blob', oid), bytes)
  }
  assert.throws(() => runGit(root, ['rev-parse', '--verify', 'HEAD'], 'unborn'), /unborn failed with status/)
})
