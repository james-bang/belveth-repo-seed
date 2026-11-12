/** Exercise shared-rule withdrawal and host-owned fact bindings after adoption. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { businessTask, checkpoint, forkHost, hostState, preflight, recordLifecycle, type LifecycleHost } from './lifecycle-host.ts'

export function verifyContentLifecycle(source: LifecycleHost): void {
  if (!source.selected.length) {
    const host = forkHost(source, 'exit-foundation')
    const { root, run, write } = host
    const baseline = run(root, 'trusted content checkpoint', ['git', 'rev-parse', 'HEAD']).trim()
    preflight(host, [], baseline)
    const before = JSON.parse(hostState(host)).files as Record<string, string>
    write(root, 'engineering/content-policy.md', '# Host content maintenance\n\nProject maintainers own retained content. [Source](../report.py), [tests](../test_report.py), [architecture](system.md), [contributor instructions](CONTRIBUTING.md) and [compatibility facts](quality.md) own current facts. Preserve decision rationale in [project decisions](decisions.md). Verify actual business behavior after changes.\n')
    write(root, 'AGENTS.md', '# Project rules\n\nPreserve integer validation. Run python3 -m unittest -v and python3 -m py_compile report.py. [Content maintenance](engineering/content-policy.md) defines ownership and validation.\n')
    write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8').replace('`pnpm run test:docs`', '`python3 -m unittest -v`'))
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
    pkg.scripts = { test: pkg.scripts.test, lint: pkg.scripts.lint }
    delete pkg.devDependencies
    write(root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
    for (const path of ['.agents/repo-seed-config.yml', 'pnpm-lock.yaml']) rmSync(join(root, path))
    for (const [path, bytes] of source.stableFiles) {
      assert.ok(readFileSync(join(root, path)).equals(bytes), `review modified material before removal: ${path}`)
      rmSync(join(root, path))
    }
    for (const path of Object.keys(before)) {
      if (source.stableFiles.has(path) || ['.agents/repo-seed-config.yml', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'vitest.config.ts'].includes(path)) continue
      assert.ok(existsSync(join(root, path)), `host content deleted: ${path}`)
    }
    const after = JSON.parse(hostState(host)).files
    for (const path of Object.keys(before).filter(path => /^(report\.py|test_report\.py|LICENSE|NOTICE|docs\/rfc\/)/.test(path))) assert.equal(after[path], before[path], `retirement changed host fact/history ${path}`)
    businessTask(host, 'foundation exit retains host task')
    checkpoint(host, 'retire foundation and retain host content')
    recordLifecycle(host, 'exit-foundation', [], baseline)
    const clone = forkHost(host, 'clean', true)
    assert.ok(!existsSync(join(clone.root, 'node_modules')))
    businessTask(clone, 'fully exited clean clone')
    recordLifecycle(clone, 'fully-exited-clean-clone', [], baseline)
  }

  if (source.selected.length) {
    const host = forkHost(source, 'replace-bindings')
    const baseline = host.run(host.root, 'trusted binding checkpoint', ['git', 'rev-parse', 'HEAD']).trim()
    const facts = readFileSync(join(host.root, 'engineering/system.md'), 'utf8')
    host.write(host.root, 'engineering/runtime.md', facts)
    host.write(host.root, 'engineering/decisions-next.md', '# Project decisions\n\nNew decisions are maintained here. Preserve [previous decisions](decisions.md), boolean rejection, output keys and the exit-2 contract.\n')
    const agents = readFileSync(join(host.root, 'AGENTS.md'), 'utf8').replace('engineering/system.md', 'engineering/runtime.md').replace('engineering/decisions.md', 'engineering/decisions-next.md')
    host.write(host.root, 'AGENTS.md', agents)
    const pkg = JSON.parse(readFileSync(join(host.root, 'package.json'), 'utf8'))
    pkg.scripts['verify:business'] = pkg.scripts.test
    host.write(host.root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
    host.run(host.root, 'new business command binding', ['pnpm', 'run', 'verify:business'], 0, 'OK')
    const sourceBytes = readFileSync(join(host.root, 'report.py'), 'utf8')
    host.write(host.root, 'report.py', sourceBytes.replace('type(value) is not int', 'not isinstance(value, int)'))
    host.run(host.root, 'new binding retains failure detection', ['pnpm', 'run', 'verify:business'], 1, 'ValueError not raised')
    host.write(host.root, 'report.py', sourceBytes)
    host.check(host.root, 'replacement bindings aggregate')
    businessTask(host, 'replacement bindings restored')
    for (const [path, bytes] of source.stableFiles) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `binding replacement changed stable file: ${path}`)
    checkpoint(host, 'replace project bindings')
    recordLifecycle(host, 'replace-project-bindings', ['foundation', ...source.selected], baseline)
  }
}
