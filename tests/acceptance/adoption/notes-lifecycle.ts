import { readMaterials } from '../../../cli/delivery.ts'
import { readHostConfig, writeHostConfig, writeDocsConfig, removeConfigSection } from '../../helpers/config.ts';
import { parse as parseYaml } from 'yaml';
/** Exercise independent Notes, bilingual withdrawal, retained obligations and eligible empty exit. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, globSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { disableRule, selectChecks, businessTask, checkpoint, forkHost, hostState, preflight, recordLifecycle, type LifecycleHost } from './lifecycle-host.ts'

const suffixes = ['.md', '.zh.md', '.i18n.yaml']
const manifestPath = '.agents/notes/archived/manifest.json'
const partial = '.agents/notes/implemented/process/2026-09-16-input-compatibility'
const rejected = '.agents/notes/rejected/process/2026-09-16-broader-integers'
const archived = '.agents/notes/archived/process/2026-09-16-local-checks'

// Discover actual records independently of both configurable consumers, then compare coverage.
const scopeInventory = `
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { markdownFiles } from '${new URL('../../../modules/doc-conventions/src/checks/markdown-scope.ts', import.meta.url).href}';
import { requireConfiguration } from '${new URL('../../../modules/workspace/src/config.ts', import.meta.url).href}';
import { isTranslationScopeFile, isTranslationPairingManifestExcluded, pairAnchorOfArgument, parseTranslationPairingManifest } from '${new URL('../../../modules/i18n/src/translation-pairing.ts', import.meta.url).href}';
const manifest = parseTranslationPairingManifest(requireConfiguration(process.cwd()).i18n);
const markdown = new Set(markdownFiles(process.cwd()).map(file => relative(process.cwd(), file.abs)));
const records = ['proposed', 'implemented', 'rejected'].flatMap(lifecycle => globSync('.agents/notes/' + lifecycle + '/**/*').filter(path => /\\.(?:md|i18n\\.yaml)$/.test(path) && !/\\/(?:AGENTS|CLAUDE)\\.md$/.test(path)));
for (const path of records) {
  assert.ok(isTranslationScopeFile(path, manifest), 'active Notes coverage: i18n hides ' + path);
  assert.ok(!isTranslationPairingManifestExcluded(pairAnchorOfArgument(path), manifest), 'active Notes coverage: no-pair exception hides ' + path);
  if (path.endsWith('.md')) assert.ok(markdown.has(path), 'active Notes coverage: Markdown hides ' + path);
}
console.log('active Notes coverage: independently checked ' + records.length + ' actual artifacts');
`

function read(host: LifecycleHost, path: string): string {
  return readFileSync(join(host.root, path), 'utf8')
}

function confirm(host: LifecycleHost, stem: string): void {
  host.run(host.root, 'confirm reviewed active Notes pair', ['pnpm', 'exec', 'repo-seed', 'i18n', 'confirm', stem + '.md'])
}

function coverage(host: LifecycleHost, expected = 0, diagnostic?: string): void {
  host.run(host.root, 'independent active Notes scope inventory', [process.execPath, '--input-type=module', '-e', scopeInventory], expected, diagnostic)
}

function recordPair(host: LifecycleHost, stem: string): void {
  host.write(host.root, stem + '.i18n.yaml', ['.md', '.zh.md'].map(suffix => {
    const bytes = readFileSync(join(host.root, stem + suffix))
    return `${basename(stem)}${suffix}: ${createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')}\n`
  }).join(''))
}

function rejectWithoutWrites(host: LifecycleHost, label: string, command: string[], diagnostic: string): void {
  const before = hostState(host)
  host.run(host.root, label, command, 1, diagnostic)
  assert.equal(hostState(host), before, `${label} wrote the rejected host`)
}

/** Prove aggregate wiring with both bypasses, then require the restored public diagnostic. */
function protection(host: LifecycleHost, checker: string, diagnostic: string, rule: string): void {
  const command = ['pnpm', 'run', 'test:docs']
  rejectWithoutWrites(host, `${checker}: aggregate rejects isolated violation`, command, diagnostic)
  const packageBytes = read(host, 'package.json')
  const configBytes = read(host, '.agents/repo-seed-config.yml')
  const checks = readHostConfig(host.root).checks as string[]
  const sourcePath = 'node_modules/@belveth/repo-seed/dist/cli.js'
  const source = read(host, sourcePath)
  const bypassStatus = checker === 'verify-agent-note-classification' ? 1 : 0
  const sharedTreeDiagnostic = checker === 'verify-agent-note-classification' ? 'note-format/invalid' : undefined
  try {
    host.write(host.root, sourcePath, disableRule(source, checker))
    const emptyOutput = host.run(host.root, `${checker}: empty checker negative control`, command, bypassStatus, sharedTreeDiagnostic)
    assert.throws(() => assert.ok(emptyOutput.includes(diagnostic), `${checker}: empty checker negative control erased the required diagnostic`), /negative control/)
    host.markNegativeControl()
    host.write(host.root, sourcePath, source)
    const removed = checker.includes('agent-note') ? 'notes' : checker.includes('translation') ? 'i18n' : 'docs'
    if (checker === 'verify-translation-prompt') {
      const pkg = JSON.parse(packageBytes)
      pkg.scripts['test:docs'] = 'repo-seed lint'
      host.write(host.root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
    } else selectChecks(host, checks.filter(check => check !== removed))
    const removedOutput = host.run(host.root, `${checker}: removed aggregate check negative control`, command, 0)
    assert.throws(() => assert.ok(removedOutput.includes(diagnostic), `${checker}: removed aggregate check negative control erased the required diagnostic`), /negative control/)
    host.markNegativeControl()
    host.write(host.root, '.agents/repo-seed-config.yml', configBytes)
    host.write(host.root, 'package.json', packageBytes)
    const entry = checker === 'verify-translation-prompt' ? ['i18n', 'check-prompt'] : ['lint']
    const restored = ['pnpm', 'exec', 'repo-seed', ...entry, '--json']
    const before = hostState(host)
    const result = JSON.parse(host.run(host.root, `${checker}: restored public selection identifies violation`, restored, 1))
    assert.ok(result.diagnostics.some((item: { source: string; code: string }) => `${item.source}/${item.code}` === rule), `${checker}: restored public entry omitted ${rule}`)
    assert.equal(hostState(host), before, `${checker}: restored check wrote host state`)
  } finally {
    host.write(host.root, sourcePath, source)
    host.write(host.root, '.agents/repo-seed-config.yml', configBytes)
    host.write(host.root, 'package.json', packageBytes)
  }
}

/** Exercise the English-only maintenance contract without adopting i18n. */
export function verifyMonolingualNotes(host: LifecycleHost): void {
  assert.ok(!existsSync(join(host.root, 'docs/i18n')))
  assert.ok(!existsSync(join(host.root, 'scripts/i18n')))
  const body = read(host, partial + '.md')
  host.write(host.root, partial + '.md', body + '\n## Maintenance evidence\n\nThe local Python suite still verifies the retained input contract.\n')
  host.check(host.root, 'English-only active decision maintenance')
  const maintained = read(host, partial + '.md')
  host.write(host.root, partial + '.md', maintained.replace('## Alternatives considered', '## Other choices'))
  protection(host, 'verify-agent-note-format', 'missing `## Alternatives considered`', 'note-format/missing-section')
  host.write(host.root, partial + '.md', maintained.replace('decision_status: implemented', 'decision_status: proposed'))
  rejectWithoutWrites(host, 'English-only status mismatch rejected', ['pnpm', 'exec', 'repo-seed', 'lint'], 'decision_status')
  host.write(host.root, partial + '.md', maintained + '\n[Missing evidence](missing.md)\n')
  rejectWithoutWrites(host, 'English-only active links still checked', ['pnpm', 'run', 'test:docs'], 'missing.md')
  host.write(host.root, partial + '.md', maintained)
  host.check(host.root, 'English-only Notes protections restored')
  const baseline = checkpoint(host, 'English-only maintenance with independent Notes tools')
  preflight(host, ['foundation', 'notes'], baseline)
  const clean = forkHost(host, 'clean-mono', true)
  assert.ok(!existsSync(join(clean.root, 'scripts/i18n')))
  clean.run(clean.root, 'clean single-language installed tools', ['pnpm', 'run', 'docs:lint'])
  clean.check(clean.root, 'clean single-language Notes and preserved archives')
  businessTask(clean, 'clean single-language Notes host')
  preflight(clean, ['foundation', 'notes'], baseline)
  recordLifecycle(clean, 'independent single-language Notes maintenance', ['foundation', 'notes'], baseline)
}

/** Explicit scope withdrawal retains inactive attachments; reentry must detect and review drift. */
function verifyNotesI18nExit(adopted: LifecycleHost, active: boolean): void {
  const host = forkHost(adopted, active ? 'notes-i18n-exit' : 'history-i18n-exit')
  const scope = '.agents/repo-seed-config.yml'
  const stems = ['proposed', 'implemented', 'rejected'].flatMap(lifecycle => globSync(`.agents/notes/${lifecycle}/**/*.md`, { cwd: host.root }))
    .filter(path => !path.endsWith('.zh.md') && !path.endsWith('/AGENTS.md')).map(path => path.slice(0, -3))
  assert.equal(stems.length > 0, active)
  const frozen = new Map(globSync('.agents/notes/archived/**/*', { cwd: host.root }).filter(path => /\.(?:md|yaml|json)$/.test(path)).map(path => [path, read(host, path)]))
  const ordinary = new Map(['engineering/methods.zh.md', 'engineering/methods.i18n.yaml'].filter(path => existsSync(join(host.root, path))).map(path => [path, read(host, path)]))
  if (active) {
    host.write(host.root, 'README.md', read(host, 'README.md') + `\n[Input decision](${partial}.zh.md#当前契约)\n`)
    host.write(host.root, partial + '.md', read(host, partial + '.md') + '\n<a id="current-contract"></a>\n\n## Current contract\n\nReject booleans and preserve count/total output.\n')
    host.write(host.root, partial + '.zh.md', read(host, partial + '.zh.md') + '\n<a id="current-contract"></a>\n\n## 当前契约\n\n拒绝布尔值并保留 count/total 输出。\n')
    for (const stem of stems) confirm(host, stem)
    coverage(host)
    const original = new Map(suffixes.map(suffix => [suffix, read(host, partial + suffix)]))
    for (const absent of [['.zh.md'], ['.i18n.yaml'], ['.zh.md', '.i18n.yaml']]) {
      for (const suffix of absent) rmSync(join(host.root, partial + suffix))
      rejectWithoutWrites(host, 'selected bilingual Notes cannot downgrade by deleting artifacts', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', partial + '.md'], absent.length === 2 ? 'in-scope documentation must merge bilingual' : 'incomplete pair — missing')
      for (const suffix of absent) host.write(host.root, partial + suffix, original.get(suffix)!)
    }
  }
  host.check(host.root, 'reviewed complete Notes before i18n withdrawal')
  const attributes = '*.py text eol=lf\n'
  host.write(host.root, '.gitattributes', attributes + '.agents/notes/**/*.i18n.yaml merge=dsh-translation-pairing\n')
  const driverKey = 'merge.dsh-translation-pairing.driver'
  host.run(host.root, 'register owned Notes pairing driver', ['git', 'config', '--local', driverKey, 'sh node_modules/@belveth/repo-seed/modules/i18n/src/merge-translation-pairing-driver.sh %O %A %B %P'])
  const baseline = checkpoint(host, 'reviewed confirmed Notes committed before i18n exit')
  const packageBefore = read(host, 'package.json')
  const configBefore = read(host, '.agents/repo-seed-config.yml')
  const routingBefore = read(host, 'AGENTS.md')
  const originalNotes = new Map(stems.flatMap(stem => suffixes.map(suffix => [stem + suffix, read(host, stem + suffix)] as const)))
  if (active) {
    preflight(host, ['foundation', 'notes'], baseline)
    const originalScope = read(host, scope)
    const smaller = readHostConfig(host.root).i18n
    smaller.include = smaller.include.filter((pattern: string) => !pattern.includes('.agents/notes/'))
    writeHostConfig(host.root, { i18n: smaller })
    coverage(host, 1, 'active Notes coverage:')
    preflight(host, ['foundation', 'notes'], baseline)
    host.write(host.root, scope, originalScope)
    host.write(host.root, 'README.md', read(host, 'README.md').replace(`${partial}.zh.md#当前契约`, `${partial}.md#current-contract`))
    writeHostConfig(host.root, { i18n: smaller })
    host.check(host.root, 'Notes with inactive attachments coexist with remaining bilingual document consumers')
    const methods = read(host, 'engineering/methods.md')
    host.write(host.root, 'engineering/methods.md', methods + '\nUnconfirmed change outside Notes.\n')
    rejectWithoutWrites(host, 'Notes-only scope exit retains other pairing checks', ['pnpm', 'run', 'test:docs'], 'out of sync')
    host.write(host.root, 'engineering/methods.md', methods)
    checkpoint(host, 'Notes-only bilingual scope exit with other consumers retained')
    recordLifecycle(host, 'Notes-only scope exit retains other bilingual consumers', ['foundation', 'notes', 'i18n'], baseline)
  }
  const shared = [...host.stableFiles.keys()].filter(path => path.startsWith('.agents/references/i18n/'))
  assert.deepEqual(shared.map(path => basename(path)).sort(), readdirSync(join(host.seed, 'modules/i18n/assets/references/i18n')).sort())
  const pkg = JSON.parse(packageBefore)
  pkg.scripts['test:docs'] = 'repo-seed lint'
  selectChecks(host, ['docs', 'notes'])
  removeConfigSection(host.root, 'i18n')
  writeDocsConfig(host.root, { budgets: { ...readHostConfig(host.root).docs.budgets, 'engineering/system.md': 10000 } })
  const retainedDocs = structuredClone(readHostConfig(host.root).docs)
  assert.ok(existsSync(join(host.root, scope)))
  assert.equal(readHostConfig(host.root).i18n, undefined)
  host.write(host.root, 'package.json', JSON.stringify(pkg, null, 2) + '\n')
  host.write(host.root, 'AGENTS.md', routingBefore.replace(/^i18n is adopted.*\n/m, '') + '\nMaintain current primary Notes. Retained translation attachments are inactive reading resources; their sidecars record only the last confirmation, without a synchronization promise. Frozen Notes remain unchanged under their seal checks. Other retained Chinese documents remain reading resources with their last confirmation; their English versions own subsequent maintenance.\n')
  host.run(host.root, 'restore Notes adoption Git driver configuration', ['git', 'config', '--local', '--unset', driverKey])
  host.write(host.root, '.gitattributes', attributes)
  host.run(host.root, 'shared i18n references survive Notes language withdrawal', ['git', 'diff', '--exit-code', '--', ...shared])
  assert.ok(!existsSync(join(host.root, 'scripts/i18n')))
  assert.ok(!existsSync(join(host.root, 'docs/i18n')))
  host.run(host.root, 'withdrawn Notes pairing driver is absent', ['git', 'check-attr', 'merge', '--', partial + '.i18n.yaml'], 0, 'merge: unspecified')
  for (const [path, content] of ordinary) assert.equal(read(host, path), content)
  for (const [path, content] of frozen) assert.equal(read(host, path), content)
  for (const [path, bytes] of host.stableFiles) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `Notes i18n exit rewrote retained stable material ${path}`)
  host.check(host.root, 'Notes aggregate after complete i18n withdrawal')
  host.run(host.root, 'Notes installed tools after complete i18n withdrawal', ['pnpm', 'run', 'docs:lint'])
  preflight(host, ['foundation', 'notes'], baseline)
  if (active) {
    host.write(host.root, partial + '.md', read(host, partial + '.md').replace('Reject booleans and preserve count/total output.', 'Reject booleans, preserve count/total output and verify empty input.'))
    host.check(host.root, 'maintain current English Notes after i18n withdrawal')
  }
  const frozenPath = [...frozen.keys()].find(path => path.endsWith('.md') && !path.endsWith('/AGENTS.md'))!
  host.write(host.root, frozenPath, read(host, frozenPath) + '\nUnauthorized history edit.\n')
  protection(host, 'verify-archived-agent-notes', 'sealed content hash changed', 'note-archive/invalid')
  host.write(host.root, frozenPath, frozen.get(frozenPath)!)
  checkpoint(host, 'complete Notes i18n withdrawal')
  host.selected = ['notes']
  recordLifecycle(host, active ? 'active Notes exit i18n with committed translation history' : 'only frozen Notes exit i18n', ['foundation', 'notes'], baseline)
  const clean = forkHost(host, 'clean-exit', true)
  assert.equal(clean.run(clean.root, 'ordinary clone has no local snapshot refs', ['git', 'for-each-ref', '--format=%(refname)', 'refs/dsh/translation-pairing/snapshots/']), '')
  for (const [path, text] of originalNotes) assert.equal(clean.run(clean.root, 'ordinary clone recovers committed pre-exit Notes', ['git', 'show', `${baseline}:${path}`]), text)
  for (const [path, content] of frozen) assert.equal(read(clean, path), content)
  clean.run(clean.root, 'clean exit checks frozen history against trusted baseline', ['env', `DSH_ARCHIVE_BASE_REF=${baseline}`, 'pnpm', 'run', 'test:docs'])
  preflight(clean, ['foundation', 'notes'], baseline)
  businessTask(clean, 'Notes clean clone after i18n exit')
  recordLifecycle(clean, 'Notes i18n exit clean clone', ['foundation', 'notes'], baseline)
  if (!active) return
  host.run(host.root, 'readoption preserves shared i18n references', ['git', 'diff', '--exit-code', '--', ...shared])
  host.write(host.root, 'package.json', packageBefore)
  const originalConfiguration = parseYaml(configBefore)
  writeHostConfig(host.root, { checks: originalConfiguration.checks, i18n: originalConfiguration.i18n })
  assert.deepEqual(readHostConfig(host.root).docs, retainedDocs)
  host.write(host.root, 'AGENTS.md', routingBefore)
  for (const stem of stems) for (const suffix of ['.zh.md', '.i18n.yaml']) assert.equal(read(host, stem + suffix), originalNotes.get(stem + suffix), 'withdrawal must retain inactive attachment bytes')
  const counterpart = read(host, partial + '.zh.md')
  rmSync(join(host.root, partial + '.zh.md'))
  rejectWithoutWrites(host, 'readoption requires missing Notes translations', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', partial + '.md'], 'incomplete pair')
  host.write(host.root, partial + '.zh.md', counterpart)
  rejectWithoutWrites(host, 'old confirmation cannot certify English maintenance', ['pnpm', 'exec', 'repo-seed', 'i18n', 'check', partial + '.md'], 'out of sync')
  host.run(host.root, 'readoption recovers confirmed English for comparison', ['pnpm', 'exec', 'repo-seed', 'i18n', 'brief', partial + '.md'], 0, 'Reject booleans and preserve count/total output.')
  host.write(host.root, partial + '.zh.md', read(host, partial + '.zh.md').replace('拒绝布尔值并保留 count/total 输出。', '拒绝布尔值、保留 count/total 输出并验证空输入。'))
  for (const stem of stems) confirm(host, stem)
  coverage(host)
  host.check(host.root, 'reviewed current Notes restored to bilingual equality')
  for (const [path, content] of frozen) assert.equal(read(host, path), content)
  checkpoint(host, 'reviewed current Notes i18n readoption')
  recordLifecycle(host, 'Notes i18n readoption after English maintenance', ['foundation', 'notes', 'i18n'], baseline)
  host.selected = ['notes', 'i18n']
  const readopted = forkHost(host, 'clean-readoption', true)
  readopted.check(readopted.root, 'clean clone validates newly confirmed Notes pairs')
  preflight(readopted, ['foundation', 'notes', 'i18n'], baseline)
  businessTask(readopted, 'clean clone after Notes i18n readoption')
  recordLifecycle(readopted, 'Notes i18n readoption clean clone', ['foundation', 'notes', 'i18n'], baseline)
}

/** Stop creating Notes while retaining the real maintained records and all frozen obligations. */
export function verifyNotesLifecycle(adopted: LifecycleHost): void {
  const host = forkHost(adopted, 'notes-maintained')
  const retain = ['foundation', ...host.selected]
  const baseline = checkpoint(host, 'Notes maintained lifecycle starting point')
  preflight(host, ['foundation', 'notes'], baseline)
  preflight(host, ['notes', 'i18n'], baseline, 1, 'notes -> foundation')
  preflight(host, ['foundation', 'i18n'], baseline, 1, partial + '.md')
  preflight(host, retain, baseline)

  const owner = 'engineering/decisions.md'
  host.write(host.root, 'AGENTS.md', read(host, 'AGENTS.md').replace(/^Notes is adopted.*$/m,
    'New Notes are disabled. New decisions belong to the [project decision owner](engineering/decisions.md). Keep existing Notes facts, partial supersessions and rejected guardrails current under the [Notes rules](.agents/references/notes/README.md); retain all three Notes checks, active bilingual coverage and frozen history protection.'))
  host.write(host.root, owner, read(host, owner) + `\n## Local verification ownership\n\nThe engineering maintainer owns new decisions here and uses [business checks](quality.md). Local verification remains independent of remote services. This owner takes over the setup workflow from the [partially superseded record](../${partial}.md); boolean rejection, count/total keys and exit-2 diagnostics remain active compatibility guarantees there. [The rejected broader-input proposal](../${rejected}.md) retains the reason that Python bool satisfies isinstance(int).\n\nA conclusion-only replacement cannot justify deleting either triplet: it would lose the unique compatibility guarantee, the Python type-system trap and the uncovered remote-service boundary. This decision changes the record owner; it does not reverse the input contract.\n`)
  for (const suffix of ['.md', '.zh.md']) {
    const en = suffix === '.md'
    host.write(host.root, partial + suffix, read(host, partial + suffix) + (en
      ? '\n## Current maintenance owner\n\n[Engineering decisions](../../../../engineering/decisions.md#local-verification-ownership) now own new setup decisions. This partially superseded triplet remains active for boolean rejection, count/total output, exit-2 diagnostics and the remote-service verification gap; [quality checks](../../../../engineering/quality.md) own the executable checks.\n'
      : '\n## 当前维护归属\n\n[工程决定](../../../../engineering/decisions.md#local-verification-ownership)现在承担新的初始化决定。本部分替代三件套继续活动，保留布尔值拒绝、count/total 输出、退出码 2 诊断和远端服务验证缺口；[质量检查](../../../../engineering/quality.md)承担可执行检查。\n'))
  }
  confirm(host, partial)
  coverage(host)
  host.check(host.root, 'stopped Notes creation retains active maintenance')
  businessTask(host, 'Notes new owner and surviving compatibility')
  host.run(host.root, 'review external decision owner and surviving Notes guarantees', ['git', 'diff', baseline, '--', 'AGENTS.md', owner, partial + '.md', partial + '.zh.md'])
  const maintained = checkpoint(host, 'stop new Notes and maintain surviving guarantees')
  const retainedRecordBytes = new Map([partial, rejected, archived].flatMap(stem => suffixes.map(suffix => [stem + suffix, read(host, stem + suffix)] as const)))

  for (const section of ['docs', 'i18n']) {
    const original = read(host, '.agents/repo-seed-config.yml')
    for (const hide of ['ignore', 'include']) {
      const config = readHostConfig(host.root)[section]
      if (hide === 'ignore') config.ignore.push('.agents/notes/implemented/**/*.md')
      else config.include = config.include.filter((pattern: string) => !pattern.includes('.agents/'))
      writeHostConfig(host.root, { [section]: config })
      const before = hostState(host)
      coverage(host, 1, 'active Notes coverage:')
      assert.equal(hostState(host), before)
      preflight(host, ['foundation', 'i18n'], maintained, 1, partial + '.md')
      host.write(host.root, '.agents/repo-seed-config.yml', original)
      coverage(host)
    }
  }
  for (const survivor of suffixes) {
    const fragment = forkHost(host, `active-fragment-${survivor.replaceAll('.', '-')}`)
    for (const suffix of suffixes.filter(suffix => suffix !== survivor)) rmSync(join(fragment.root, partial + suffix))
    preflight(fragment, ['foundation', 'i18n'], maintained, 1, partial + survivor)
    recordLifecycle(fragment, `active ${survivor} fragment refuses Notes exit`, retain, maintained)
  }

  const cases = [
    { checker: 'verify-md-links', rule: 'md-links/anchor', path: 'README.md', append: '\n[Historical evidence](.agents/notes/archived/process/2026-09-16-local-checks.md#missing-frozen-anchor)\n', diagnostic: 'missing-frozen-anchor' },
    { checker: 'verify-md-wrap', rule: 'md-wrap/hard-wrap', path: 'README.md', append: '\nAn active paragraph\nthat is hard-wrapped.\n', diagnostic: 'hard-wrapped' },
    { checker: 'verify-doc-budgets', rule: 'doc-budgets/invalid', path: 'AGENTS.md', append: '\n' + 'overflow '.repeat(2000) + '\n', diagnostic: 'exceeds the 1950-word ceiling' },
    { checker: 'verify-skill-invocation-metadata', rule: 'skill-metadata/invalid', path: '.agents/skills/seed-translate-docs/agents/openai.yaml', replace: ['allow_implicit_invocation: false', 'allow_implicit_invocation: true'], diagnostic: 'Claude Code manual-only=true but Codex manual-only=false' },
    { checker: 'verify-translation-pairing', rule: 'translation-pairing/out-of-sync', path: partial + '.md', append: '\nUnconfirmed unilateral maintenance.\n', diagnostic: 'out of sync' },
    { checker: 'verify-translation-prompt', rule: 'translation-prompt/invalid', path: 'node_modules/@belveth/repo-seed/modules/i18n/src/examples/translation-prompt/response.txt', replace: ['<final>', '<unexpected>'], diagnostic: 'verify-translation-prompt: translation response: missing or unterminated <final> section' },
  ]
  for (const item of cases) {
    const original = read(host, item.path)
    try {
      host.write(host.root, item.path, item.replace ? original.replace(item.replace[0], item.replace[1]) : original + item.append)
      assert.notEqual(read(host, item.path), original, `${item.checker} negative fixture must change bytes`)
      protection(host, item.checker, item.diagnostic, item.rule)
    } finally {
      host.write(host.root, item.path, original)
    }
    host.check(host.root, `${item.checker}: restored aggregate`)
  }
  const pairBeforeFormat = suffixes.map(suffix => read(host, partial + suffix))
  host.write(host.root, partial + '.md', pairBeforeFormat[0].replace('## Alternatives considered', '## Other choices'))
  host.write(host.root, partial + '.zh.md', pairBeforeFormat[1].replace('## 曾考虑的替代方案', '## 其他选择'))
  confirm(host, partial)
  protection(host, 'verify-agent-note-format', 'missing `## Alternatives considered`', 'note-format/missing-section')
  suffixes.forEach((suffix, index) => host.write(host.root, partial + suffix, pairBeforeFormat[index]))
  host.check(host.root, 'format protection restored without a pairing failure')

  const invalidClass = '.agents/notes/unknown'
  host.write(host.root, invalidClass + '/marker.txt', 'classification-only tree marker\n')
  // Format also walks the tree; its later failure cannot substitute for the classification CLI's own diagnostic.
  protection(host, 'verify-agent-note-classification', 'note-classification/invalid: structure: unknown/ — unknown lifecycle folder', 'note-classification/invalid')
  rmSync(join(host.root, invalidClass), { recursive: true })
  host.check(host.root, 'classification protection restored')

  const frozenBody = read(host, archived + '.md')
  host.write(host.root, archived + '.md', frozenBody + '\nUnauthorized frozen edit.\n')
  protection(host, 'verify-archived-agent-notes', 'sealed content hash changed', 'note-archive/invalid')
  host.write(host.root, archived + '.md', frozenBody)
  host.check(host.root, 'all retained Notes protections restored')
  for (const [path, bytes] of retainedRecordBytes) assert.equal(read(host, path), bytes)
  for (const [path, bytes] of host.stableFiles) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `Notes lifecycle rewrote stable material ${path}`)
  recordLifecycle(host, 'Notes stop new records while maintaining active obligations', retain, maintained)
  checkpoint(host, 'retained Notes ready for clean clone')
  const clean = forkHost(host, 'clean', true)
  preflight(clean, retain, maintained)
  coverage(clean)
  clean.check(clean.root, 'clean installed Notes retained aggregate')
  businessTask(clean, 'clean installed Notes maintenance')
  recordLifecycle(clean, 'clean installed Notes retained maintenance', retain, maintained)

  verifyNotesI18nExit(adopted, true)
  verifyHistoryOnly(adopted)
}

/** Begin before active compatibility records existed, then archive only a completed local exercise. */
function verifyHistoryOnly(adopted: LifecycleHost): void {
  const host = forkHost(adopted, 'notes-history-only')
  const start = host.run(host.root, 'locate actual first adoption checkpoint', ['git', 'log', '--format=%H', '--fixed-strings', '--grep=adopt stable documentation capabilities']).trim()
  assert.match(start, /^[0-9a-f]{40}$/)
  host.run(host.root, 'branch before creation of valuable active Notes', ['git', 'checkout', '-b', 'history-only', start])
  coverage(host)
  const active = '.agents/notes/implemented/process/2026-09-20-completed-local-exercise'
  const frozen = active.replace('/implemented/', '/archived/')
  host.write(host.root, 'engineering/historical-target.md', '# Completed local target\n\n## Evidence\n\nThis temporary setup file has no remaining product consumer.\n')
  host.write(host.root, active + '.md', '---\ntype: Decision\ntitle: Completed local exercise\ndecision_status: implemented\n---\n\nEnglish | [中文](2026-09-20-completed-local-exercise.zh.md)\n\n## Problem\n\nThe isolated host needed an initial local setup check.\n\n## Decision\n\nThe setup check completed against [the temporary target](../../../../engineering/historical-target.md#evidence). This decision owns no surviving compatibility contract, alternative or coverage gap.\n\n## Alternatives considered\n\n**External service:** unnecessary for this completed local fixture.\n\n## Consequences\n\nThe setup result preserves historical evidence without guiding future product work.\n')
  host.write(host.root, active + '.zh.md', '---\ntype: Decision\ntitle: 已完成的本地演练\ndecision_status: implemented\n---\n\n[English](2026-09-20-completed-local-exercise.md) | 中文\n\n## 问题\n\n隔离宿主需要一次初始本地设置检查。\n\n## 决定\n\n设置检查已针对[临时目标](../../../../engineering/historical-target.md#evidence)完成。本决定没有剩余兼容契约、替代方案或验证缺口。\n\n## 曾考虑的替代方案\n\n**外部服务：**已完成的本地样例无需它。\n\n## 后果\n\n设置结果保存历史证据，不再指导未来产品工作。\n')
  confirm(host, active)
  host.check(host.root, 'valid implemented record before lifecycle archival')
  checkpoint(host, 'complete local exercise with no future decision value')
  const beforeArchive = new Map(['.md', '.zh.md'].map(suffix => [suffix, read(host, active + suffix)]))
  mkdirSync(dirname(join(host.root, frozen)), { recursive: true })
  for (const suffix of suffixes) renameSync(join(host.root, active + suffix), join(host.root, frozen + suffix))
  for (const suffix of ['.md', '.zh.md']) {
    host.write(host.root, frozen + suffix, read(host, frozen + suffix).replace('decision_status: implemented\n', 'decision_status: implemented\narchive_date: 2026-09-20\n'))
    assert.equal(read(host, frozen + suffix).replace('archive_date: 2026-09-20\n', ''), beforeArchive.get(suffix))
  }
  recordPair(host, frozen)
  host.run(host.root, 'seal eligible completed exercise', ['pnpm', 'exec', 'repo-seed', 'notes', 'seal', '--base', "HEAD"])
  host.write(host.root, 'AGENTS.md', read(host, 'AGENTS.md').replace(/^Notes is adopted.*$/m,
    'New Notes are disabled. [Engineering decisions](engineering/decisions.md) own new decisions. Only frozen Notes history remains; preserve all Notes materials, historical ignores, inbound links, seals and the trusted pre-change baseline. Run every declared documentation check.'))
  renameSync(join(host.root, 'engineering/historical-target.md'), join(host.root, 'engineering/completed-setup.md'))
  host.write(host.root, 'README.md', read(host, 'README.md') + `\nThe [completed exercise](${frozen}.md#decision) is historical evidence. The [setup result](engineering/completed-setup.md) now owns the retained material.\n`)
  host.check(host.root, 'history-only aggregate skips historical outbound link while checking inbound anchor')
  const baseline = checkpoint(host, 'retain only legitimately frozen Notes history')
  const retain = ['foundation', ...host.selected]
  preflight(host, retain, baseline)
  preflight(host, ['foundation', 'i18n'], baseline, 1, 'frozen history requires retained notes')
  const sealedBytes = new Map(suffixes.map(suffix => [suffix, read(host, frozen + suffix)]))
  const manifest = read(host, manifestPath)

  host.write(host.root, frozen + '.md', sealedBytes.get('.md') + '\nTampering.\n')
  protection(host, 'verify-archived-agent-notes', 'sealed content hash changed', 'note-archive/invalid')
  host.write(host.root, frozen + '.md', sealedBytes.get('.md')!)
  rmSync(join(host.root, frozen + '.zh.md'))
  rejectWithoutWrites(host, 'history-only missing frozen fragment rejected', ['pnpm', 'run', 'test:docs'], 'sealed artifact is missing')
  host.write(host.root, frozen + '.zh.md', sealedBytes.get('.zh.md')!)
  const moved = frozen.replace('/process/', '/testing/')
  mkdirSync(dirname(join(host.root, moved)), { recursive: true })
  for (const suffix of suffixes) renameSync(join(host.root, frozen + suffix), join(host.root, moved + suffix))
  rejectWithoutWrites(host, 'history-only frozen move rejected by seal checker', ['pnpm', 'exec', 'repo-seed', 'lint'], 'sealed artifact is missing')
  for (const suffix of suffixes) renameSync(join(host.root, moved + suffix), join(host.root, frozen + suffix))
  host.check(host.root, 'history-only frozen fragments and paths restored')
  const readme = read(host, 'README.md')
  host.write(host.root, 'README.md', readme.replace('#decision)', '#missing-historical-anchor)'))
  protection(host, 'verify-md-links', 'missing-historical-anchor', 'md-links/anchor')
  host.write(host.root, 'README.md', readme)

  const forged = forkHost(host, 'committed-forgery')
  forged.write(forged.root, frozen + '.md', read(forged, frozen + '.md').replace('setup check completed', 'forged check completed'))
  recordPair(forged, frozen)
  const forgedManifest = JSON.parse(manifest)
  for (const suffix of suffixes) forgedManifest.files['process/' + basename(frozen) + suffix] = 'sha256:' + createHash('sha256').update(read(forged, frozen + suffix)).digest('hex')
  forged.write(forged.root, manifestPath, JSON.stringify(forgedManifest, null, 2) + '\n')
  checkpoint(forged, 'committed body sidecar and manifest forgery')
  forged.write(forged.root, 'push-marker.txt', 'second commit preserves the forged state\n')
  checkpoint(forged, 'second commit after coordinated forgery')
  rejectWithoutWrites(forged, 'trusted push-before baseline rejects committed coordinated forgery', ['env', `DSH_ARCHIVE_BASE_REF=${baseline}`, 'pnpm', 'run', 'test:docs'], 'sealed manifest hash changed')
  preflight(forged, retain, baseline, 1, 'sealed manifest hash changed')
  recordLifecycle(forged, 'trusted baseline rejects committed archive forgery', retain, baseline)
  for (const suffix of suffixes) forged.write(forged.root, frozen + suffix, sealedBytes.get(suffix)!)
  forged.write(forged.root, manifestPath, manifest)
  forged.run(forged.root, 'restored committed forgery aggregate against trusted baseline', ['env', `DSH_ARCHIVE_BASE_REF=${baseline}`, 'pnpm', 'run', 'test:docs'])
  const erased = forkHost(host, 'erased-history')
  for (const path of globSync('.agents/notes/archived/**/*', { cwd: erased.root })) {
    if (!path.endsWith('/AGENTS.md') && /\.(?:md|yaml|json)$/.test(path)) rmSync(join(erased.root, path))
  }
  rmSync(join(erased.root, manifestPath), { force: true })
  preflight(erased, ['foundation'], baseline, 1, 'required for current or baseline')
  recordLifecycle(erased, 'erased archive and manifest cannot fabricate empty history', retain, baseline)
  for (const suffix of suffixes) assert.equal(read(host, frozen + suffix), sealedBytes.get(suffix))
  assert.equal(read(host, manifestPath), manifest)
  for (const [path, bytes] of host.stableFiles) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `history-only Notes rewrote stable material ${path}`)
  host.check(host.root, 'history-only protections restored')
  businessTask(host, 'history-only retained host')
  recordLifecycle(host, 'Notes history only after eligible completed lifecycle', retain, baseline)
  verifyNotesI18nExit(host, false)
}

/** The caller supplies an actual first-adoption checkpoint with no current or prior Notes records. */
export function verifyEmptyNotesExit(adopted: LifecycleHost): void {
  assert.equal(globSync('.agents/notes/*/*/*', { cwd: adopted.root }).filter(path => /\.(?:md|yaml)$/.test(path)).length, 0)
  assert.deepEqual(JSON.parse(read(adopted, manifestPath)).files, {})
  for (const keepI18n of [true, false]) {
    const host = forkHost(adopted, keepI18n ? 'empty-notes-retain-i18n' : 'empty-notes-exit-i18n')
    const baseline = checkpoint(host, 'actual no-record Notes adoption checkpoint')
    const retain = keepI18n ? ['foundation', 'i18n'] : ['foundation']
    preflight(host, retain, baseline)
    const preserved = new Map(['report.py', 'test_report.py', 'LICENSE', 'NOTICE', 'engineering/decisions.md', ...(existsSync(join(host.root, 'docs/rfc/integer-input.md')) ? ['docs/rfc/integer-input.md'] : [])].map(path => [path, read(host, path)]))
    const config = JSON.parse(readFileSync(join(host.seed, 'tests/acceptance/adoption/fixtures/materials.json'), 'utf8'))
    const removedModules = keepI18n ? ['notes'] : ['notes', 'i18n']
    const removedDeclarations: string[] = removedModules.flatMap(name => config.modules[name].files)
    const removal = [...host.stableFiles.keys(), manifestPath].filter(path => removedDeclarations.some(prefix => path === prefix || path.startsWith(prefix + '/')))
    for (const path of new Set(removal)) rmSync(join(host.root, path))
    for (const path of removal) assert.ok(!existsSync(join(host.root, path)), `empty Notes exit retained withdrawn material ${path}`)
    // These copies are fixture-owned and unchanged; an actual host reviews modified rules individually.
    const retainedExpected = new Map(host.stableFiles)
    for (const [path, bytes] of readMaterials(host.seed, ['docs', ...(keepI18n ? ['i18n'] : [])])) {
      if (!host.stableFiles.has(path) || removal.includes(path)) continue
      assert.ok(readFileSync(join(host.root, path)).equals(host.stableFiles.get(path)!))
      host.write(host.root, path, bytes.toString('utf8'))
      retainedExpected.set(path, bytes)
    }
    const packageData = JSON.parse(read(host, 'package.json'))
    packageData.scripts['test:docs'] = 'repo-seed lint' + (keepI18n ? ' && repo-seed i18n check-prompt' : '')
    selectChecks(host, ['docs', ...(keepI18n ? ['i18n'] : [])])
    if (!keepI18n) removeConfigSection(host.root, 'i18n')
    host.write(host.root, 'package.json', JSON.stringify(packageData, null, 2) + '\n')
    host.write(host.root, 'AGENTS.md', read(host, 'AGENTS.md').split('\n').filter(line => !line.startsWith('Notes is adopted') && (keepI18n || !line.startsWith('i18n is adopted'))).join('\n')
      + '\nNew decisions belong to [engineering decisions](engineering/decisions.md). The engineering maintainer owns retained project documents and verifies source, commands and links with the remaining documentation and business checks.\n')
    const markdownPath = '.agents/repo-seed-config.yml'
    const markdown = readHostConfig(host.root).docs
    markdown.ignore = markdown.ignore.filter((pattern: string) => !pattern.startsWith('.agents/notes/'))
    writeDocsConfig(host.root, markdown)
    if (keepI18n) {
      writeHostConfig(host.root, { i18n: { include: ['engineering/reference.md'], ignore: [], excluded: [] } })
      host.write(host.root, 'engineering/reference.md', '# Report maintenance\n\nEnglish | [中文](reference.zh.md)\n\nRun python3 -m unittest -v from the root to verify integer validation and count/total output.\n')
      host.write(host.root, 'engineering/reference.zh.md', '# 报告维护\n\n[English](reference.md) | 中文\n\n从根目录运行 python3 -m unittest -v，验证整数校验与 count/total 输出。\n')
      confirm(host, 'engineering/reference')
      const before = read(host, 'engineering/reference.md')
      host.write(host.root, 'engineering/reference.md', before + '\nReview input errors.\n')
      rejectWithoutWrites(host, 'i18n remains active for an independent consumer after empty Notes exit', ['pnpm', 'run', 'test:docs'], 'out of sync')
      host.write(host.root, 'engineering/reference.md', before)
    }
    for (const [path, bytes] of preserved) assert.equal(read(host, path), bytes)
    for (const [path, bytes] of retainedExpected) {
      if (!removal.includes(path)) assert.ok(readFileSync(join(host.root, path)).equals(bytes), `empty Notes exit changed retained material beyond reviewed navigation ${path}`)
    }
    host.check(host.root, 'empty Notes exit retained aggregate')
    host.run(host.root, 'empty Notes exit retained installed tools', ['pnpm', 'run', 'docs:lint'])
    businessTask(host, 'empty Notes exit')
    preflight(host, retain, baseline)
    checkpoint(host, 'eligible empty Notes exit ready for independent install')
    recordLifecycle(host, 'empty Notes exit with independent i18n decision', retain, baseline)
    const clean = forkHost({ ...host, selected: retain.filter(name => name !== 'foundation') }, 'clean', true)
    preflight(clean, retain, baseline)
    clean.check(clean.root, 'clean installed empty Notes exit aggregate')
    businessTask(clean, 'clean installed empty Notes exit')
    recordLifecycle(clean, 'clean installed empty Notes exit', retain, baseline)
  }
}
