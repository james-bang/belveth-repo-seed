/** Exercise manual content retirement and concrete host ownership replacement after adoption. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { businessTask, checkpoint, forkHost, hostState, preflight, recordLifecycle, type LifecycleHost } from './lifecycle-host.ts'

// These fixture-specific judgments were independently reviewed in the lifecycle semantic report.
export const replacementReviews: { host: string; candidate: string; method: string; document: string; verdict: 'accept' | 'reject'; reason: string }[] = []

export function verifyContentLifecycle(source: LifecycleHost): void {
  const plan = JSON.parse(readFileSync(join(source.seed, 'migration/modules.json'), 'utf8'))
  const modules: string[] = source.selected.length ? ['guide', 'subsystems', 'cookbook', 'postmortem', 'base-docs', 'development-methods'] : ['foundation']
  for (const module of modules) {
    const host = forkHost(source, `exit-${module}`)
    const { root, run, write, check } = host
    const baseline = run(root, 'trusted content checkpoint', ['git', 'rev-parse', 'HEAD']).trim()
    const retain = module === 'foundation' ? [] : ['foundation', ...source.selected.filter(name => name !== module)]
    preflight(host, retain, baseline)
    const before = JSON.parse(hostState(host)).files as Record<string, string>
    const delivery: string[] = (module === 'foundation' ? plan.foundation : plan.modules[module]).files
    const removed = [...source.stableFiles.keys()].filter(path => delivery.some(prefix => path === prefix || path.startsWith(prefix + '/')))
    const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8')
    const policy = '# Host content maintenance\n\nThe project maintainers own retained content. [Source](../report.py), [tests](../test_report.py), [architecture](system.md), [contributor instructions](CONTRIBUTING.md) and [compatibility facts](quality.md) own current facts. Preserve historical observations in incident records and decision rationale in [project decisions](decisions.md).\n\n## guide\n\nCLI users need Python 3, the repository root, literal stdin input, observable stdout and stderr, exit status, and recovery. Keep the normal integer example, boolean rejection, empty-input retry and no-file-effects guarantee. Execute the documented commands after source changes; retain limitations and fix navigation with content.\n\n## subsystems\n\nMaintain caller-visible inputs, outputs, failure conditions, input and result ownership, all public interfaces and verified references after code changes. No network, persistence or extension behavior may be inferred.\n\n## cookbook\n\nMaintain prerequisites, ordered commands, observable success and rejection, retry behavior and unchanged project state. Execute every operation and report unavailable prerequisites separately from expected failure.\n\n## postmortem\n\nPreserve the exercise label, scope, sequence, causal source change, missed ordinary test, failing boolean regression, restoration and coverage limits. Historical observations are not rewritten as current production incidents.\n\n## base-docs\n\nThe filled handbook pages remain project facts. Recheck their source, composition, contributor commands and verification limits with the engineering owners above. Templates are not required for their maintenance.\n\n## development-methods\n\nProject maintainers review changes against callers, compatibility facts, real tests and decision history. Preserve existing findings, business code and tests; record new judgments in project decisions.\n'
    write(root, 'engineering/content-policy.md', policy)
    if (module === 'foundation') {
      write(root, 'AGENTS.md', '# Project rules\n\nPreserve integer validation. Run python3 -m unittest -v and python3 -m py_compile report.py. [Content maintenance](engineering/content-policy.md) defines ownership and validation.\n')
      write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8').replace('`pnpm run test:docs`', '`python3 -m unittest -v`'))
      const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
      pkg.scripts = { test: pkg.scripts.test, lint: pkg.scripts.lint }
      delete pkg.devDependencies
      write(root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
      // These are fixture-owned configuration files, separately reviewed from delivered materials.
      for (const path of ['scripts/markdown/markdown-scope.manifest.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'vitest.config.ts']) rmSync(join(root, path))
    } else {
      const route = module === 'guide' ? 'Guide is adopted.'
        : module === 'base-docs' ? 'The base fact templates'
          : module === 'development-methods' ? 'Use [simplification]'
            : `${module} is adopted.`
      write(root, 'AGENTS.md', agents.split('\n').filter(line => !line.startsWith(route)).join('\n') + `\nThe ${module} capability is retired. Project maintainers own its retained documents under [host content maintenance](engineering/content-policy.md#${module}); remaining capabilities and bilingual checks still apply.\n`)
      const projectPages = Object.keys(before).filter(path => path.startsWith(`docs/${module}/`) && path.endsWith('.md') && !source.stableFiles.has(path))
      for (const path of projectPages) write(root, path, readFileSync(join(root, path), 'utf8').replace(/\(SCHEMA(?:\.zh)?\.md\)/g, `(../../engineering/content-policy.md#${module})`))
      if (host.selected.includes('i18n')) for (const path of projectPages.filter(path => !path.endsWith('.zh.md'))) run(root, 'confirm reviewed host ownership links', ['pnpm', 'run', 'verify-translation-pairing', '--write', path])
    }
    for (const path of removed) {
      assert.ok(readFileSync(join(root, path)).equals(source.stableFiles.get(path)!), `review modified material before removal: ${path}`)
      rmSync(join(root, path))
    }
    for (const [path, bytes] of source.stableFiles) if (!removed.includes(path)) assert.ok(readFileSync(join(root, path)).equals(bytes), `remaining stable material changed: ${path}`)
    for (const path of Object.keys(before)) {
      if (source.stableFiles.has(path) || path.startsWith('scripts/') || ['pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'vitest.config.ts'].includes(path)) continue
      assert.ok(existsSync(join(root, path)), `host content deleted: ${path}`)
    }
    const after = JSON.parse(hostState(host)).files
    for (const path of Object.keys(before).filter(path => /^(report\.py|test_report\.py|LICENSE|NOTICE|handbook\/|docs\/rfc\/|\.agents\/notes\/archived\/)/.test(path))) assert.equal(after[path], before[path], `retirement changed host fact/history ${path}`)
    if (module !== 'foundation') check(root, `${module}: retained aggregate`)
    businessTask(host, `${module}: retained task`)
    if (module === 'guide') {
      const guide = readFileSync(join(root, 'docs/guide/report.md'), 'utf8')
      const command = /```sh\n([\s\S]*?)\n```/.exec(guide)![1]
      run(root, 'replacement Guide executes its retained command', ['sh', '-c', command], 0, '"total": 4')
      const invalid = guide.replace('It exits 2 with the integer-list diagnostic and no JSON result.', '')
      replacementReviews.push(
        { host: host.name, candidate: 'complete host Guide method', method: policy, document: guide, verdict: 'accept', reason: 'The maintainer, Python prerequisites, real command, outputs, exit-2 rejection, retry and maintenance trigger are preserved; this fixture executes the task.' },
        { host: host.name, candidate: 'omitted failure guarantee', method: policy, document: invalid, verdict: 'reject', reason: 'The reader loses the failure exit status and no-result guarantee. A working successful command does not establish the missing contract.' },
        { host: host.name, candidate: 'missing content owner and maintenance method', method: '# Content\n\nKeep documents.\n', document: guide, verdict: 'reject', reason: 'This method names no maintainer, prerequisites, failure recovery or maintenance trigger. Existing prose cannot establish continuing ownership.' },
      )
    }
    checkpoint(host, `retire ${module} and retain host content`)
    recordLifecycle(host, `exit-${module}`, retain, baseline)
    if (module === 'foundation') {
      const clone = forkHost(host, 'clean', true)
      assert.ok(!existsSync(join(clone.root, 'node_modules')))
      businessTask(clone, 'fully exited clean clone')
      recordLifecycle(clone, 'fully-exited-clean-clone', [], baseline)
    }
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
