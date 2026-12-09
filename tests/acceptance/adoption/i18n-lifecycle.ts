import { parse as parseYaml } from 'yaml';
import { readHostConfig, writeHostConfig, writeDocsConfig, removeConfigSection } from '../../helpers/config.ts';
/** Exercise manual i18n scope changes, Git ownership, withdrawal and readoption on adopted hosts. */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'

import { businessTask, checkpoint, forkHost, hostState, preflight, recordLifecycle, type LifecycleHost } from './lifecycle-host.ts'
import { disableRule, selectChecks } from './lifecycle-host.ts'

const guide = 'docs/examples/report.md'
const guideZh = 'docs/examples/report.zh.md'
const guideMeta = 'docs/examples/report.i18n.yaml'
const scope = '.agents/repo-seed-config.yml'
const driverKey = 'merge.dsh-translation-pairing.driver'
const nameKey = 'merge.dsh-translation-pairing.name'
const driver = 'sh node_modules/@belveth/repo-seed/modules/i18n/src/merge-translation-pairing-driver.sh %O %A %B %P'
const snapshotPrefix = 'refs/dsh/translation-pairing/snapshots/'

function read(host: LifecycleHost, path: string): string {
  return readFileSync(join(host.root, path), 'utf8')
}

function confirm(host: LifecycleHost, path: string, label: string): void {
  host.run(host.root, label, ['pnpm', 'exec', 'repo-seed', 'i18n', 'confirm', path])
}

function rejected(host: LifecycleHost, label: string, command: string[], expected: number, diagnostic: string): void {
  const before = hostState(host)
  host.run(host.root, label, command, expected, diagnostic)
  assert.equal(hostState(host), before, `${label} changed host state`)
}

function documentTask(host: LifecycleHost, label: string): void {
  host.run(host.root, `${label}: retained document command`, ['sh', '-c', read(host, guide).match(/```sh\n([\s\S]*?)\n```/)![1]], 0, '"count": 3')
  businessTask(host, label)
}

function scopedLifecycle(original: LifecycleHost): void {
  const host = forkHost(original, 'i18n-scope')
  const reference = 'docs/examples/reference.md'
  const referenceZh = 'docs/examples/reference.zh.md'
  const referenceMeta = 'docs/examples/reference.i18n.yaml'
  host.write(host.root, reference, '# Report reference\n\nEnglish | [中文](reference.zh.md)\n\n<a id="overview"></a>\n\n## Summary\n\nPython 3 reads a JSON integer list from stdin. [Source](../../report.py) owns the count, total and exit-2 behavior; [tests](../../test_report.py) verify it. The report maintainers update this reference after CLI changes.\n')
  host.write(host.root, referenceZh, '# 报表参考\n\n[English](reference.md) | 中文\n\n<a id="overview"></a>\n\n## 摘要\n\nPython 3 从 stdin 读取 JSON 整数列表。[源码](../../report.py)维护数量、总和与退出码 2 的行为；[测试](../../test_report.py)验证该行为。报表维护者在 CLI 变化后更新本文。\n')
  confirm(host, reference, 'confirm reference before withdrawing it from bilingual scope')
  host.write(host.root, guide, read(host, guide) + '\n[Report reference](reference.md?view=cli#overview)\n')
  host.write(host.root, guideZh, read(host, guideZh) + '\n[报表参考](reference.zh.md?view=cli#overview)\n')
  confirm(host, guide, 'confirm active incoming locale links')
  host.check(host.root, 'active reference locale links are equivalent')
  const baseline = checkpoint(host, 'valid bilingual reference checkpoint')
  preflight(host, ['foundation', 'i18n'], baseline)
  const retainedReference = new Map([reference, referenceZh, referenceMeta].map(path => [path, read(host, path)]))
  const manifest = readHostConfig(host.root).i18n
  manifest.ignore.push(reference, referenceZh)
  writeHostConfig(host.root, { i18n: manifest })
  rejected(host, 'scope contraction exposes non-equivalent language targets', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', guide], 1, 'link target')
  host.write(host.root, guideZh, read(host, guideZh).replace('reference.zh.md?view=cli#overview', 'reference.md?view=cli#overview'))
  host.write(host.root, 'AGENTS.md', read(host, 'AGENTS.md') + '\nReport maintainers own both retained reference language resources. The English [reference](docs/examples/reference.md?view=cli#overview) is authoritative. Its sidecar preserves the last bilingual confirmation and does not attest to later independent edits. Active document pairs keep following the configured i18n scope.\n')
  confirm(host, guide, 'confirm shared authoritative target with query and fragment preserved')
  for (const path of [guide, guideZh]) assert.ok(read(host, path).includes('reference.md?view=cli#overview'))
  host.check(host.root, 'contracted scope retains public and active bilingual checks')
  for (const [path, content] of retainedReference) assert.equal(read(host, path), content)
  rejected(host, 'outside-scope confirmation is rejected', ['pnpm', 'exec', 'repo-seed', 'i18n', 'confirm', reference], 2, 'not an in-scope pair')
  rejected(host, 'outside-scope brief is rejected', ['pnpm', 'exec', 'repo-seed', 'i18n', 'brief', reference], 2, 'not an in-scope documentation pair')
  host.write(host.root, reference, read(host, reference) + '\n[Invalid reference](missing-scope-target.md)\n')
  rejected(host, 'withdrawn reference remains under public link checks', ['pnpm', 'run', 'test:docs'], 1, 'missing-scope-target.md')
  host.write(host.root, reference, retainedReference.get(reference)!)
  const activeEnglish = read(host, guide)
  host.write(host.root, guide, activeEnglish.replace('For report CLI users:', 'For local report CLI users:'))
  assert.notEqual(read(host, guide), activeEnglish)
  rejected(host, 'contracted aggregate rejects active one-sided edits', ['pnpm', 'run', 'test:docs'], 1, 'out of sync')
  rejected(host, 'contracted active scope still rejects one-sided edits', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', guide], 1, 'out of sync')
  const checker = 'node_modules/@belveth/repo-seed/dist/cli.js'
  const checkerSource = read(host, checker)
  const originalConfig = read(host, '.agents/repo-seed-config.yml')
  for (const disabling of ['implementation', 'aggregate']) {
    if (disabling === 'implementation') host.write(host.root, checker, disableRule(checkerSource, 'verify-translation-pairing'))
    else {
      selectChecks(host, ['docs'])
    }
    const before = hostState(host)
    assert.throws(() => host.check(host.root, `contracted scope detects disabled pairing ${disabling}`, 1, 'out of sync'), error => error instanceof assert.AssertionError && error.actual === 0 && error.expected === 1)
    host.markNegativeControl()
    assert.equal(hostState(host), before)
    host.write(host.root, checker, checkerSource)
    host.write(host.root, '.agents/repo-seed-config.yml', originalConfig)
  }
  rejected(host, 'restored contracted aggregate rejects the same active drift', ['pnpm', 'run', 'test:docs'], 1, 'out of sync')
  host.run(host.root, 'contracted scope brief recovers its confirmed baseline', ['pnpm', 'exec', 'repo-seed', 'i18n', 'brief', guide], 0, 'For report CLI users:')
  host.write(host.root, guide, activeEnglish)
  host.write(host.root, '.gitattributes', '*.py text eol=lf\ndocs/examples/*.i18n.yaml merge=dsh-translation-pairing\ndocs/examples/reference.i18n.yaml merge=union\n')
  host.run(host.root, 'register explicitly scoped pairing driver', ['git', 'config', '--local', driverKey, driver])
  host.run(host.root, 'inside scope uses pairing merge policy', ['git', 'check-attr', 'merge', '--', guideMeta], 0, `${guideMeta}: merge: dsh-translation-pairing`)
  host.run(host.root, 'outside scope uses host union policy', ['git', 'check-attr', 'merge', '--', referenceMeta], 0, `${referenceMeta}: merge: union`)
  host.run(host.root, 'unrelated reference sidecars inherit no pairing driver', ['git', 'check-attr', 'merge', '--', '.agents/skills/seed-maintain-docs/SKILL.i18n.yaml'], 0, 'merge: unspecified')
  checkpoint(host, 'scoped merge policies')
  host.run(host.root, 'create independent left merge branch', ['git', 'switch', '-c', 'scope-left'])
  const activeChinese = read(host, guideZh)
  host.write(host.root, guide, activeEnglish.replace('For report CLI users:', 'For local report CLI users:'))
  host.write(host.root, guideZh, activeChinese.replace('面向报表 CLI 用户：', '面向本地报表 CLI 用户：'))
  confirm(host, guide, 'confirm left active merge input')
  host.write(host.root, referenceMeta, retainedReference.get(referenceMeta)! + '# host review: left\n')
  checkpoint(host, 'left scoped maintenance')
  host.run(host.root, 'return to independent right merge branch', ['git', 'switch', 'main'])
  host.write(host.root, guide, activeEnglish.replace('Recheck this guide after CLI or validation changes.', 'Recheck this guide after CLI, validation or argument changes.'))
  host.write(host.root, guideZh, activeChinese.replace('CLI 或校验规则变化后重新核对本指南。', 'CLI、校验规则或参数变化后重新核对本指南。'))
  confirm(host, guide, 'confirm right active merge input')
  host.write(host.root, referenceMeta, retainedReference.get(referenceMeta)! + '# host review: right\n')
  checkpoint(host, 'right scoped maintenance')
  host.run(host.root, 'real Git merge applies independent inside and outside policies', ['git', 'merge', '--no-edit', 'scope-left'])
  assert.equal(host.run(host.root, 'scoped merge has no unresolved stages', ['git', 'ls-files', '--unmerged']), '')
  assert.ok(read(host, guide).includes('For local report CLI users:'))
  assert.ok(read(host, guide).includes('CLI, validation or argument changes.'))
  assert.ok(read(host, referenceMeta).includes('# host review: left'))
  assert.ok(read(host, referenceMeta).includes('# host review: right'))
  for (const line of retainedReference.get(referenceMeta)!.trim().split('\n')) assert.ok(read(host, referenceMeta).includes(line))
  host.check(host.root, 'merged contracted scope aggregate')
  documentTask(host, 'retained document after scope contraction')
  recordLifecycle(host, 'i18n-partial-scope-and-actual-merge', ['foundation', 'i18n'], baseline)
}

function completeLifecycle(original: LifecycleHost, registration: 'unregistered' | 'registered' | 'previous-values'): void {
  const host = forkHost(original, `i18n-exit-${registration}`)
  const attributes = '*.py text eol=lf\n*.host merge=host-history\n'
  const hook = '#!/bin/sh\nexec python3 -m unittest -v\n'
  host.write(host.root, '.gitattributes', attributes)
  host.write(host.root, 'host-policy.host', 'Host merge baseline.\n')
  host.write(host.root, '.host-hooks/pre-commit', hook)
  host.run(host.root, 'preserve host hook ownership', ['git', 'config', '--local', 'core.hooksPath', '.host-hooks'])
  host.run(host.root, 'make existing host hook executable', ['chmod', '+x', '.host-hooks/pre-commit'])
  host.run(host.root, 'preserve other merge driver', ['git', 'config', '--local', 'merge.host-history.driver', 'true'])
  const previous = registration === 'previous-values'
  if (previous) {
    host.run(host.root, 'establish prior driver value', ['git', 'config', '--local', driverKey, 'true'])
    host.run(host.root, 'establish prior driver label', ['git', 'config', '--local', nameKey, 'Host-owned pairing history'])
  }
  const priorConfig = host.run(host.root, 'record configuration before optional registration', ['git', 'config', '--local', '--list'])
  if (registration !== 'unregistered') {
    host.write(host.root, '.gitattributes', attributes + 'docs/examples/*.i18n.yaml merge=dsh-translation-pairing\n')
    host.run(host.root, 'explicit pairing driver registration', ['git', 'config', '--local', driverKey, driver])
    host.run(host.root, 'explicit pairing name registration', ['git', 'config', '--local', nameKey, 'Bilingual pairing records'])
  }
  confirm(host, guide, 'preserve recoverable confirmed blobs before exit')
  const snapshots = host.run(host.root, 'inventory snapshot recovery refs before exit', ['git', 'for-each-ref', '--format=%(refname) %(objectname)', snapshotPrefix])
  assert.notEqual(snapshots, '')
  const baseline = checkpoint(host, `valid ${registration} i18n exit checkpoint`)
  preflight(host, ['foundation'], baseline)
  const record = read(host, guideMeta)
  const confirmedEnglish = read(host, guide)
  const confirmedChinese = read(host, guideZh)
  const oldBlob = record.match(/^report\.md: ([a-f0-9]+)$/m)![1]
  const retainedPaths = ['LICENSE', 'NOTICE', 'report.py', 'test_report.py', '.host-hooks/pre-commit', 'host-policy.host', 'engineering/system.md', 'engineering/decisions.md', ...(host.name.startsWith('existing-') ? ['docs/rfc/integer-input.md'] : [])]
  const retained = new Map(retainedPaths.map(path => [path, read(host, path)]))
  const packageBefore = read(host, 'package.json')
  const configBefore = read(host, '.agents/repo-seed-config.yml')
  const routingBefore = read(host, 'AGENTS.md')
  const shared = [...host.stableFiles.keys()].filter(path => path.startsWith('.agents/references/i18n/'))
  assert.deepEqual(shared.map(path => basename(path)).sort(), readdirSync(join(host.seed, 'modules/i18n/assets/references/i18n')).sort())
  for (const path of shared) {
    if (host.stableFiles.has(path)) assert.ok(readFileSync(join(host.root, path)).equals(host.stableFiles.get(path)!))
  }
  if (registration !== 'unregistered') {
    if (previous) {
      host.run(host.root, 'restore previous driver value', ['git', 'config', '--local', driverKey, 'true'])
      host.run(host.root, 'restore previous driver name', ['git', 'config', '--local', nameKey, 'Host-owned pairing history'])
    } else {
      host.run(host.root, 'remove only owned driver key', ['git', 'config', '--local', '--unset', driverKey])
      host.run(host.root, 'remove only owned name key', ['git', 'config', '--local', '--unset', nameKey])
    }
    host.write(host.root, '.gitattributes', attributes)
  }
  assert.equal(host.run(host.root, 'verify original config values restored exactly', ['git', 'config', '--local', '--list']), priorConfig)
  assert.equal(read(host, '.gitattributes'), attributes)
  host.run(host.root, 'withdrawn document sidecars have no pairing merge attribute', ['git', 'check-attr', 'merge', '--', guideMeta], 0, 'merge: unspecified')
  const pkg = JSON.parse(packageBefore)
  pkg.scripts['test:docs'] = 'repo-seed lint'
  selectChecks(host, ['docs'])
  removeConfigSection(host.root, 'i18n')
  writeDocsConfig(host.root, { budgets: { ...readHostConfig(host.root).docs.budgets, [guide]: 10000 } })
  const retainedDocs = structuredClone(readHostConfig(host.root).docs)
  assert.ok(existsSync(join(host.root, scope)))
  assert.equal(readHostConfig(host.root).i18n, undefined)
  host.write(host.root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
  host.write(host.root, 'AGENTS.md', routingBefore.replace(/^i18n is adopted.*\n/m, '') + '\nReport maintainers maintain the English document under its existing content contract and public checks. Retained Chinese documents are independent reading resources; their sidecars record the last bilingual confirmation. The English report guide owns the current commands and recovery behavior.\n')
  host.run(host.root, 'shared i18n references survive withdrawal', ['git', 'diff', '--exit-code', '--', ...shared])
  for (const path of shared) assert.ok(existsSync(join(host.root, path)))
  for (const [path, bytes] of host.stableFiles) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `i18n exit changed retained stable material ${path}`)
  host.write(host.root, guide, confirmedEnglish.replace('For report CLI users:', 'For local report CLI users:'))
  assert.notEqual(read(host, guide), confirmedEnglish)
  assert.equal(read(host, guideZh), confirmedChinese)
  assert.equal(read(host, guideMeta), record)
  host.check(host.root, 'monolingual document maintenance after complete i18n exit')
  host.run(host.root, 'remaining public tools run after i18n exit', ['pnpm', 'run', 'docs:lint'])
  documentTask(host, 'complete i18n exit')
  for (const [path, text] of retained) assert.equal(read(host, path), text)
  assert.equal(host.run(host.root, 'snapshot recovery refs survive complete exit', ['git', 'for-each-ref', '--format=%(refname) %(objectname)', snapshotPrefix]), snapshots)
  assert.equal(host.run(host.root, 'confirmed English content remains recoverable after exit', ['git', 'cat-file', 'blob', oldBlob]), confirmedEnglish)
  checkpoint(host, `complete ${registration} i18n exit`)
  recordLifecycle(host, `i18n-complete-exit-${registration}`, ['foundation'], baseline)
  host.selected = []

  if (registration === 'registered') {
    host.run(host.root, 'create post-exit left merge branch', ['git', 'switch', '-c', 'exit-merge-left'])
    host.write(host.root, guideMeta, record + '# Independent language review: left\n')
    host.write(host.root, 'host-policy.host', 'Host merge left.\n')
    checkpoint(host, 'post-exit left host maintenance')
    host.run(host.root, 'create post-exit right merge branch from clean exit', ['git', 'switch', '-c', 'exit-merge-right', 'main'])
    host.write(host.root, guideMeta, record + '# Independent language review: right\n')
    host.write(host.root, 'host-policy.host', 'Host merge right.\n')
    checkpoint(host, 'post-exit right host maintenance')
    host.run(host.root, 'withdrawn sidecars use ordinary text merge while other driver remains active', ['git', 'merge', '--no-edit', 'exit-merge-left'], 1, `CONFLICT (content): Merge conflict in ${guideMeta}`)
    assert.ok(read(host, guideMeta).includes('<<<<<<< HEAD'))
    assert.equal(read(host, 'host-policy.host'), 'Host merge right.\n')
    assert.equal(host.run(host.root, 'only independent sidecar has unresolved merge stages', ['git', 'diff', '--name-only', '--diff-filter=U']).trim(), guideMeta)
    host.run(host.root, 'abort post-exit host-policy merge', ['git', 'merge', '--abort'])
    host.run(host.root, 'return to complete exit checkpoint', ['git', 'switch', 'main'])
    for (const [path, text] of retained) assert.equal(read(host, path), text)
    assert.equal(read(host, guideMeta), record)
    assert.equal(host.run(host.root, 'actual post-exit merge preserves original configuration', ['git', 'config', '--local', '--list']), priorConfig)
    host.check(host.root, 'post-exit merge recovery restores remaining aggregate')
    const clean = forkHost(host, 'clean-exit', true)
    assert.equal(clean.run(clean.root, 'ordinary clone does not transfer local snapshot refs', ['git', 'for-each-ref', '--format=%(refname)', snapshotPrefix]), '')
    assert.equal(clean.run(clean.root, 'clean exit clone recovers committed confirmation content', ['git', 'cat-file', 'blob', oldBlob]), confirmedEnglish)
    clean.run(clean.root, 'clean exit clone retains trustworthy pre-exit commit', ['git', 'cat-file', '-e', `${baseline}^{commit}`])
    clean.check(clean.root, 'clean exit clone runs remaining checks')
    documentTask(clean, 'clean clone after complete i18n exit')
    recordLifecycle(clean, 'i18n-exit-clean-clone', ['foundation'], baseline)
  }

  preflight(host, ['foundation', 'i18n'], baseline)
  host.run(host.root, 'readoption keeps exact shared i18n materials', ['git', 'diff', '--exit-code', '--', ...shared])
  host.write(host.root, 'package.json', packageBefore)
  const originalConfiguration = parseYaml(configBefore)
  writeHostConfig(host.root, { checks: originalConfiguration.checks, i18n: originalConfiguration.i18n })
  assert.deepEqual(readHostConfig(host.root).docs, retainedDocs)
  host.write(host.root, 'AGENTS.md', routingBefore)
  for (const path of shared) if (host.stableFiles.has(path)) assert.ok(readFileSync(join(host.root, path)).equals(host.stableFiles.get(path)!))
  rejected(host, 'readoption detects retained one-sided changes before confirmation', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', guide], 1, 'out of sync')
  host.run(host.root, 'readoption brief exposes last confirmed English baseline', ['pnpm', 'exec', 'repo-seed', 'i18n', 'brief', guide], 0, 'For report CLI users:')
  assert.equal(read(host, guideMeta), record, 'readoption must not bulk-rehash unreviewed pairs')
  assert.equal(read(host, guideZh), confirmedChinese)
  host.write(host.root, guideZh, confirmedChinese.replace('面向报表 CLI 用户：', '面向本地报表 CLI 用户：'))
  confirm(host, guide, 'confirm reviewed and synchronized readopted pair')
  host.check(host.root, 'readopted i18n aggregate')
  documentTask(host, 'readopted bilingual document')
  assert.equal(host.run(host.root, 'readoption preserves other driver and original configuration', ['git', 'config', '--local', '--list']), priorConfig)
  host.run(host.root, 'original snapshot ref remains addressable after readoption', ['git', 'cat-file', '-e', `${snapshotPrefix}${oldBlob}^{blob}`])
  checkpoint(host, `readopt i18n after ${registration} exit`)
  recordLifecycle(host, `i18n-readopt-${registration}`, ['foundation', 'i18n'], baseline)
  host.selected = ['i18n']
  if (registration === 'registered') {
    const clean = forkHost(host, 'clean-readoption', true)
    assert.equal(clean.run(clean.root, 'readoption clone starts without local snapshot refs', ['git', 'for-each-ref', '--format=%(refname)', snapshotPrefix]), '')
    clean.run(clean.root, 'readoption clone retains pre-exit baseline', ['git', 'cat-file', '-e', `${baseline}^{commit}`])
    assert.equal(clean.run(clean.root, 'readoption clone recovers pre-exit confirmed content', ['git', 'cat-file', 'blob', oldBlob]), confirmedEnglish)
    clean.check(clean.root, 'clean readoption clone runs bilingual checks')
    documentTask(clean, 'clean clone after i18n readoption')
    recordLifecycle(clean, 'i18n-readoption-clean-clone', ['foundation', 'i18n'], baseline)
  }
}

function interruptedLifecycle(original: LifecycleHost): void {
  const host = forkHost(original, 'i18n-interruption')
  host.write(host.root, '.gitattributes', '*.py text\ndocs/examples/*.i18n.yaml merge=dsh-translation-pairing\n')
  host.run(host.root, 'register pairing driver for interrupted exit', ['git', 'config', '--local', driverKey, driver])
  host.run(host.root, 'record inherited first driver label', ['git', 'config', '--local', '--add', nameKey, 'Bilingual pairing records'])
  host.run(host.root, 'record conflicting additional driver label', ['git', 'config', '--local', '--add', nameKey, 'Host override'])
  const baseline = checkpoint(host, 'registered host before interrupted exit')
  preflight(host, ['foundation'], baseline)
  host.write(host.root, 'report.py', read(host, 'report.py') + '\n# Unrelated host work must survive exit recovery.\n')
  host.write(host.root, 'host-work.txt', 'Unrelated untracked work.\n')
  const originalState = hostState(host)
  const originalAttributes = read(host, '.gitattributes')
  const originalRouting = read(host, 'AGENTS.md')
  host.run(host.root, 'first owned driver change before configuration conflict', ['git', 'config', '--local', '--unset', driverKey])
  host.write(host.root, '.gitattributes', '*.py text\n')
  host.write(host.root, 'AGENTS.md', originalRouting.replace(/^i18n is adopted.*\n/m, ''))
  rejected(host, 'ambiguous multivalue config interrupts withdrawal', ['git', 'config', '--local', '--unset', nameKey], 5, 'multiple values')
  host.run(host.root, 'restore only changed driver key after interrupted withdrawal', ['git', 'config', '--local', driverKey, driver])
  host.write(host.root, '.gitattributes', originalAttributes)
  host.write(host.root, 'AGENTS.md', originalRouting)
  // Git may reorder keys while preserving the exact values; compare values separately from file/index/ref identity.
  const restored = JSON.parse(hostState(host))
  const before = JSON.parse(originalState)
  assert.deepEqual(restored.config.trim().split('\n').sort(), before.config.trim().split('\n').sort())
  delete restored.config
  delete before.config
  assert.deepEqual(restored, before)
  host.check(host.root, 'original i18n combination restored after configuration conflict')
  documentTask(host, 'interrupted exit recovery preserves unrelated work')
  const unrelatedSource = read(host, 'report.py')
  const unrelatedFile = read(host, 'host-work.txt')
  host.run(host.root, 'create left branch for unresolved merge precondition', ['git', 'switch', '-c', 'interruption-left'])
  const readme = read(host, 'README.md')
  host.write(host.root, 'README.md', readme.replace('# Python report', '# Python report left'))
  host.run(host.root, 'stage only left merge fixture', ['git', 'add', 'README.md'])
  host.run(host.root, 'commit only left merge fixture', ['git', 'commit', '-m', 'left host README'])
  host.run(host.root, 'switch to independent right branch with unrelated changes', ['git', 'switch', 'main'])
  host.write(host.root, 'README.md', readme.replace('# Python report', '# Python report right'))
  host.run(host.root, 'stage only right merge fixture', ['git', 'add', 'README.md'])
  host.run(host.root, 'commit only right merge fixture', ['git', 'commit', '-m', 'right host README'])
  host.run(host.root, 'create actual unresolved merge before withdrawal', ['git', 'merge', '--no-edit', 'interruption-left'], 1, 'CONFLICT (content): Merge conflict in README.md')
  rejected(host, 'unresolved merge blocks any withdrawal writes', ['sh', '-c', 'if test -n "$(git ls-files --unmerged)"; then echo "i18n withdrawal blocked: resolve or abort the existing Git merge first" >&2; exit 1; fi'], 1, 'i18n withdrawal blocked')
  host.run(host.root, 'abort only the fixture merge', ['git', 'merge', '--abort'])
  assert.equal(read(host, 'report.py'), unrelatedSource)
  assert.equal(read(host, 'host-work.txt'), unrelatedFile)
  assert.equal(read(host, '.gitattributes'), originalAttributes)
  assert.equal(host.run(host.root, 'driver remains registered after merge interruption', ['git', 'config', '--local', '--get', driverKey]).trim(), driver)
  host.check(host.root, 'restored original combination after merge abort')
  documentTask(host, 'unresolved merge recovery')
  recordLifecycle(host, 'i18n-interrupted-exit-and-scoped-recovery', ['foundation', 'i18n'], baseline)
}

/** Each scenario starts from the caller's clean, maintained document+i18n Git checkpoint. */
export function verifyI18nLifecycle(host: LifecycleHost): void {
  scopedLifecycle(host)
  for (const registration of ['unregistered', 'registered', 'previous-values'] as const) completeLifecycle(host, registration)
  interruptedLifecycle(host)
}
