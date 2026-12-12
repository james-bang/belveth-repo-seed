import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, readFileSync, readdirSync, readlinkSync } from 'node:fs'
import { join } from 'node:path'

function snapshot(root: string) {
  const paths = new Map<string, string>()
  const git = (...args: string[]) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  })
  paths.set('.git/HEAD', git('rev-parse', 'HEAD', '--symbolic-full-name', 'HEAD'))
  paths.set('.git/index', git('ls-files', '-v', '--stage', '-z'))

  function visit(dir: string) {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = join(dir, entry.name)
      if (path === '.git') continue
      if (entry.isDirectory()) {
        visit(path)
        continue
      }
      const file = join(root, path)
      const { mode } = lstatSync(file)
      if (entry.isSymbolicLink()) paths.set(path, 'link:' + readlinkSync(file))
      else if (entry.isFile()) paths.set(path, mode + ':' + createHash('sha256').update(readFileSync(file)).digest('hex'))
      else throw new Error('Unexpected file type in agent host: ' + path)
    }
  }
  visit('')
  return paths
}

export function observeHost(root: string) {
  const before = snapshot(root)
  return () => {
    const after = snapshot(root)
    const paths = new Set([...before.keys(), ...after.keys()])
    return [...paths].filter(path => before.get(path) !== after.get(path)).sort()
  }
}

export function withinScope<T>(root: string, allowed: (path: string) => boolean, run: () => T) {
  const changes = observeHost(root)
  let value: T
  let changed: string[]
  try {
    value = run()
  } finally {
    changed = changes()
    const unexpected = changed.filter(path => !allowed(path))
    if (unexpected.length) throw new Error('Unexpected session edits: ' + unexpected.join(', '))
  }
  return { value, changed }
}
