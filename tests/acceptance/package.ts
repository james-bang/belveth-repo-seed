import { reportContext, writeReport } from './report.ts'
import { writeDocsConfig, writeHostConfig, removeConfigSection } from '../helpers/config.ts';
/** Verify host commands and Wiki contracts through one real package installation. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, lstatSync, realpathSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Worker } from 'node:worker_threads'
import { readMaterials } from '../../cli/delivery.ts'
import { anchorCache, findViolations } from '../../modules/doc-conventions/src/checks/verify-md-links.ts'
import { packCli } from './adoption/package-install.ts'
import { packageCommandRunner, type PackageCommandResult } from './package-command.ts'
import type { Root } from 'mdast'
import type { Result } from '../../modules/result.ts'
import { parse as parseYaml } from 'yaml'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import { visit } from 'unist-util-visit'
import { toString } from 'mdast-util-to-string'

const seed = resolve(import.meta.dirname, '../..')
const source = reportContext(seed)
const directory = mkdtempSync(join(tmpdir(), 'bv-install-'))
const host = join(directory, 'host with spaces')
const installer = join(directory, 'tools')
const results: PackageCommandResult[] = []
const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', DSH_ARCHIVE_BASE_REF: 'HEAD' }
const run = packageCommandRunner(env, results)
let portable: Promise<Error | undefined> | undefined
let complete = false
let tarballSha256 = ''
const wikiChecks: string[] = []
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
function files(root: string): string[] {
  return readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => relative(root, join(e.parentPath, e.name))).sort()
}
function snapshot(root: string): [string, string | null][] {
  return readdirSync(root, { recursive: true, withFileTypes: true }).map((e): [string, string | null] => {
    const path = join(e.parentPath, e.name)
    return [relative(root, path), e.isDirectory() ? null : readFileSync(path).toString('base64')]
  }).sort(([a], [b]) => a.localeCompare(b))
}
function put(root: string, file: string, body: string) {
  const path = join(root, file)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, body)
}
function checkResourceLinks(root: string, resources: string[]): number {
  const parser = unified().use(remarkParse).use(remarkFrontmatter, ['yaml']).use(remarkGfm)
  const documents = new Map<string, { tree: Root; anchors: Set<string> }>()
  for (const file of resources.filter(file => file.endsWith('.md'))) {
    const source = readFileSync(join(root, file), 'utf8')
    assert.ok(source.trim(), `${file}: empty Markdown resource`)
    assert.doesNotMatch(source, /\uFFFD/, `${file}: invalid UTF-8`)
    assert.doesNotMatch(source, /SKILL\.md|\.agents\/skills\//, `${file}: Wiki references must work without Skills`)
    const tree = parser.parse(source)
    const anchors = new Set<string>()
    visit(tree, 'heading', node => {
      const base = toString(node).toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')
      let anchor = base
      for (let suffix = 1; anchors.has(anchor); suffix++) anchor = `${base}-${suffix}`
      anchors.add(anchor)
    })
    visit(tree, 'html', node => {
      const html = node.value.replace(/<!--[\s\S]*?-->/g, '')
      for (const match of html.matchAll(/<a\s+id=["']([^"']+)["']/g)) anchors.add(match[1])
    })
    documents.set(resolve(root, file), { tree, anchors })
  }
  let checked = 0
  for (const [file, { tree }] of documents) {
    visit(tree, node => {
      if (node.type !== 'link' && node.type !== 'image' && node.type !== 'definition') return
      const url = node.url
      if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('//')) return
      const location = `${relative(root, file)}:${node.position!.start.line}: ${url}`
      const path = decodeURIComponent(url.split(/[?#]/, 1)[0])
      assert.equal(isAbsolute(path), false, `${location}: resource links must be relative`)
      const target = path ? resolve(dirname(file), path) : file
      const local = relative(root, target)
      assert.ok(local !== '..' && !local.startsWith('../'), `${location}: target escapes the project`)
      assert.ok(existsSync(target), `${location}: missing target`)
      const hash = url.indexOf('#')
      if (hash !== -1 && target.endsWith('.md')) {
        const fragment = decodeURIComponent(url.slice(hash + 1))
        assert.ok(documents.get(target)?.anchors.has(fragment), `${location}: missing anchor`)
      }
      checked++
    })
  }
  assert.ok(checked > 0, 'Static contracts must provide actual navigation links')
  return checked
}

try {
  mkdirSync(host); mkdirSync(installer)
  const tarball = packCli(join(directory, 'package'))
  tarballSha256 = createHash('sha256').update(readFileSync(tarball)).digest('hex')
  const worker = new Worker(new URL('./adoption/portable-global.ts', import.meta.url), { workerData: { directory, tarball, env } })
  portable = new Promise<Error | undefined>(done => {
    let failure: Error | undefined
    worker.on('message', (commands: PackageCommandResult[]) => results.unshift(...commands))
    worker.on('error', error => { failure = error })
    worker.on('exit', code => done(code === 0 ? undefined : failure ?? new Error(`Portable global acceptance exited with status ${code}`)))
  })
  run('npm installs tarball without build scripts', installer, ['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund', tarball])
  const pkg = join(installer, 'node_modules/@belveth/repo-seed')
  const cli = join(pkg, 'dist/cli.js')
  const manifest = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'))
  assert.equal(manifest.name, '@belveth/repo-seed')
  assert.deepEqual(manifest.bin, { 'repo-seed': 'dist/cli.js' })
  for (const path of ['AGENTS.md', 'GUIDE.md', 'GUIDE.zh.md', 'GUIDE.i18n.yaml', 'scripts', 'tests', '.agents', '.github', 'externals', '.artifacts', 'packages', 'licenses']) assert.ok(!existsSync(join(pkg, path)), `Repository-owned material shipped: ${path}`)
  assert.deepEqual(files(join(pkg, 'docs')), [
    'cookbook/adopt-docs.i18n.yaml', 'cookbook/adopt-docs.md', 'cookbook/adopt-docs.zh.md',
    'upgrade-guide/v0.1.1.i18n.yaml', 'upgrade-guide/v0.1.1.md', 'upgrade-guide/v0.1.1.zh.md',
    'user/README.i18n.yaml', 'user/README.md', 'user/README.zh.md',
  ])
  for (const path of ['README.md', 'README.zh.md', 'docs/user/README.md', 'docs/user/README.zh.md',
    'docs/cookbook/adopt-docs.md', 'docs/cookbook/adopt-docs.zh.md',
    'docs/upgrade-guide/v0.1.1.md', 'docs/upgrade-guide/v0.1.1.zh.md', 'CONTRIBUTING.md', 'CONTRIBUTING.zh.md',
    'CODE_OF_CONDUCT.md', 'CODE_OF_CONDUCT.zh.md', 'SECURITY.md', 'SECURITY.zh.md', 'ACCESSIBILITY.md', 'ACCESSIBILITY.zh.md']) {
    assert.deepEqual(readFileSync(join(pkg, path)), readFileSync(join(seed, path)), `Installed documentation bytes: ${path}`)
    assert.deepEqual(findViolations(join(pkg, path), anchorCache(), pkg), [], `Installed documentation links: ${path}`)
  }
  run('npm-installed executable entry works', installer, [join(installer, 'node_modules/.bin/repo-seed'), '--help'], 0, 'lint')
  run('npm-installed init entry works', installer, [join(installer, 'node_modules/.bin/repo-seed'), 'init', '--help'], 0, '--dry-run')
  const moduleDirectories = ['doc-conventions', 'wiki', 'notes', 'i18n']
  const moduleAssets = moduleDirectories.map(moduleDirectory => `modules/${moduleDirectory}/assets`)
  for (const path of ['cli', 'modules', ...moduleAssets]) {
    const packagedSource = inventory(join(pkg, path))
    assert.ok(Object.keys(packagedSource).every(file => !/\.(spec|test)\.ts$/.test(file)), 'test-only file in ' + path)
    const source = Object.fromEntries(Object.entries(inventory(join(seed, path))).filter(([file]) => !file.split('/').includes('tests')));
    assert.deepEqual(packagedSource, source, 'packaged source: ' + path)
  }
  for (const moduleDirectory of moduleDirectories) {
    assert.deepEqual(readFileSync(join(pkg, 'modules', moduleDirectory, 'module.ts')), readFileSync(join(seed, 'modules', moduleDirectory, 'module.ts')))
    assert.ok(!existsSync(join(pkg, 'modules', moduleDirectory, 'tests')))
  }
  const initTemplates = ['modules/adoption/assets/init/common.md', ...moduleAssets.map(path => `${path}/init.md`)]
  for (const template of initTemplates) assert.ok(existsSync(join(pkg, template)), `Missing packaged template: ${template}`)
  assert.ok(!existsSync(join(pkg, 'foundation')))
  assert.ok(!existsSync(join(pkg, 'tests')), 'repository tests must not ship')
  assert.ok(!existsSync(join(pkg, 'modules/i18n/src/test-fixture-cleanup.ts')), 'test cleanup must not ship')
  assert.ok(!existsSync(join(pkg, 'modules/i18n/src/snapshots')), 'golden test snapshots must not ship')
  assert.ok(existsSync(join(pkg, 'modules/wiki/src/lint.ts')))
  assert.ok(existsSync(join(pkg, 'modules/okf/src/run.ts')))
  assert.ok(!existsSync(join(pkg, 'src/wiki')))
  assert.ok(!existsSync(join(pkg, 'src/i18n')))
  assert.ok(!existsSync(join(pkg, 'src/notes')))
  assert.ok(existsSync(join(pkg, 'modules/notes/src/verify-archived-agent-notes.ts')))
  assert.ok(existsSync(join(pkg, 'modules/i18n/src/merge-translation-pairing-driver.sh')))
  assert.ok(!existsSync(join(pkg, 'src/upstream')))
  assert.ok(!existsSync(join(pkg, 'src/wiki-lint.ts')))
  assert.ok(!existsSync(join(pkg, 'src/markdown-config.ts')))
  for (const old of ['seed.ts', 'lint.ts', 'resources.ts', 'pack.ts', 'operations']) assert.ok(!existsSync(join(pkg, 'src', old)));
  for (const current of ['modules/adoption/src/write.ts', 'modules/adoption/src/materials.ts', 'cli/checks.ts', 'modules/wiki/src/resources.ts', 'modules/notes/src/resources.ts']) assert.ok(existsSync(join(pkg, current)));
  for (const name of ['LICENSE', 'NOTICE']) assert.deepEqual(readFileSync(join(pkg, name)), readFileSync(join(seed, name)), `Installed attribution: ${name}`)
  assert.ok(existsSync(join(pkg, 'modules/adoption/assets/repo-seed-config.yml')))
  const before = inventory(pkg)
  const release = join(directory, 'bumped release')
  const bumpedVersion = `${Number(manifest.version.split('.')[0]) + 1}.0.0`
  cpSync(pkg, release, { recursive: true, filter: path => path !== join(pkg, 'node_modules') })
  symlinkSync(join(seed, 'node_modules'), join(release, 'node_modules'), 'junction')
  put(release, 'package.json', JSON.stringify({ ...manifest, version: bumpedVersion }))
  run('rebuild after version bump', release, [process.execPath, 'build.ts'])
  const [{ filename }] = JSON.parse(run('pack rebuilt release', release, ['npm', 'pack', '--json', '--ignore-scripts', '--pack-destination', directory]))
  const minimal = join(directory, 'existing documents')
  put(minimal, 'package.json', JSON.stringify({ name: 'existing-documents', version: manifest.version }))
  run('install rebuilt package after version bump', minimal, ['npm', 'install', '--save-dev', '--no-audit', '--no-fund', join(directory, filename)])
  const existingReadme = '# Existing project\n\nExisting single-language documentation.\n'
  writeFileSync(join(minimal, 'README.md'), existingReadme)
  const originalHostRules = '# Host instructions\n\nPreserve the project rules.\n'
  writeFileSync(join(minimal, 'AGENTS.md'), originalHostRules)
  const minimalBin = join(minimal, 'node_modules/.bin/repo-seed')
  const minimalRun = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, minimal, [minimalBin, ...args], expected, diagnostic)
  run('Docs-only dry run without Git', minimal, ['npx', '--no-install', 'repo-seed', 'init', '--checks', 'docs', '--dry-run'])
  assert.ok(!existsSync(join(minimal, 'docs')))
  minimalRun('Docs-only init without Git', ['init', '--checks', 'docs'])
  const docsMaterials = readMaterials(seed, ['docs'])
  for (const skill of ['seed-design-agent-tools', 'seed-review-code']) {
    const path = join('.agents/skills', skill, 'SKILL.md')
    assert.deepEqual(readFileSync(join(minimal, path)), docsMaterials.get(path), `init delivers the ${skill} projection`)
  }
  assert.ok(!existsSync(join(minimal, 'docs')), 'shared rules must leave host docs to the project')
  const hostRules = readFileSync(join(minimal, 'AGENTS.md'), 'utf8')
  assert.ok(hostRules.startsWith(originalHostRules))
  for (const file of ['docs/user/README.md', 'docs/user/README.zh.md']) {
    const entry = readFileSync(join(pkg, file), 'utf8').match(/```markdown\n([\s\S]*?)\n```/)?.[1]
    assert.ok(entry && hostRules.includes(entry), `${file} must show the generated docs module section`)
  }
  minimalRun('quick-start first lint', ['lint'])
  for (const phase of ['configuration', 'resource', 'temporary', 'published', 'published-new']) {
    const interrupted = join(directory, `interrupted ${phase}`)
    mkdirSync(interrupted)
    const rootPolicy = '\uFEFF# Existing policy\r\n\r\nKeep host content.'
    if (phase !== 'published-new') put(interrupted, 'AGENTS.md', rootPolicy)
    const foreignTemporary = '.repo-seed-agent-entry.aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.tmp'
    put(interrupted, foreignTemporary, 'Unrelated file')
    const beforeNames = new Set(readdirSync(interrupted))
    const configPath = join(interrupted, '.agents/repo-seed-config.yml')
    const failed = '.agents/skills/seed-design-agent-tools/SKILL.md'
    assert.ok(!existsSync(configPath) && !existsSync(join(interrupted, failed)))
    const child = spawnSync(process.execPath, ['--import', pathToFileURL(join(seed, 'tests/acceptance/fixtures/root-entry-interruption.ts')).href, cli, '--project', interrupted, '--json', 'init', '--checks', 'docs'], {
      cwd: interrupted, env: { ...env, SEED_ENTRY_ROOT: interrupted, SEED_ENTRY_PHASE: phase }, encoding: 'utf8',
    })
    if (child.error) throw child.error
    results.push({ label: `installed init killed during ${phase}`, status: child.status, signal: child.signal, output: child.stdout + child.stderr })
    assert.equal(child.signal, 'SIGKILL', child.stdout + child.stderr)
    const lock = join(interrupted, '.repo-seed-agent-entry.lock')
    assert.ok(existsSync(lock))
    const published = phase.startsWith('published')
    const rootBytes = readFileSync(join(interrupted, 'AGENTS.md'))
    if (published) assert.ok(rootBytes.toString().includes('<!-- repo-seed:entry:end -->'))
    else assert.deepEqual(rootBytes, Buffer.from(rootPolicy))
    if (phase === 'configuration') {
      run('partial configuration blocks comparison before recovery', interrupted, [process.execPath, cli, '--project', interrupted, 'resources', 'diff'], 2)
      assert.deepEqual(readFileSync(configPath), Buffer.from('checks: [docs]\n').subarray(0, 5))
      rmSync(configPath)
    }
    if (phase === 'resource') {
      assert.deepEqual(readFileSync(join(interrupted, failed)), readFileSync(join(pkg, 'modules/writing/assets/skills/seed-design-agent-tools/SKILL.md')).subarray(0, 5))
      const compared = JSON.parse(run('partial resource differs before inspected repair', interrupted, [process.execPath, cli, '--project', interrupted, '--json', 'resources', 'diff', failed]))
      assert.equal(compared.resources.entries.length, 1)
      assert.equal(compared.resources.entries[0].path, failed)
      assert.equal(compared.resources.entries[0].state, 'different')
      rmSync(join(interrupted, failed))
    }
    run('abandoned lock blocks actual retry', interrupted, [process.execPath, cli, '--project', interrupted, 'init', '--checks', 'docs'], 2, 'EEXIST')
    rmSync(lock)
    const operationTemporaries = readdirSync(interrupted).filter(name => !beforeNames.has(name) && /^\.repo-seed-agent-entry\.[\da-f-]{36}\.tmp$/.test(name))
    assert.equal(operationTemporaries.length, phase === 'temporary' || phase === 'published-new' ? 1 : 0)
    if (operationTemporaries.length === 1) {
      const temporary = join(interrupted, operationTemporaries[0]!)
      assert.deepEqual(readFileSync(temporary), phase === 'temporary' ? Buffer.from(rootPolicy).subarray(0, 5) : rootBytes)
      rmSync(temporary)
    }
    run('preview after inspected interruption recovery', interrupted, [process.execPath, cli, '--project', interrupted, 'init', '--checks', 'docs', '--dry-run'])
    const recovered = JSON.parse(run('retry installed init after inspected recovery', interrupted, [process.execPath, cli, '--project', interrupted, '--json', 'init', '--checks', 'docs']))
    assert.equal(recovered.agentEntry.written, !published)
    assert.deepEqual(parseYaml(readFileSync(configPath, 'utf8')).checks, ['docs'])
    const final = readFileSync(join(interrupted, 'AGENTS.md'))
    if (phase !== 'published-new') assert.deepEqual(final.subarray(0, Buffer.byteLength(rootPolicy)), Buffer.from(rootPolicy))
    const repeated = JSON.parse(run('repeat recovered installed init', interrupted, [process.execPath, cli, '--project', interrupted, '--json', 'init']))
    assert.equal(repeated.agentEntry.action, 'preserve'); assert.equal(repeated.agentEntry.written, false)
    assert.deepEqual(readFileSync(join(interrupted, 'AGENTS.md')), final)
    assert.equal(readFileSync(join(interrupted, foreignTemporary), 'utf8'), 'Unrelated file')
    assert.deepEqual(readdirSync(interrupted).filter(name => name.startsWith('.repo-seed-agent-entry')), [foreignTemporary])
  }
  const compared = JSON.parse(minimalRun('installed static resources match current projection', ['resources', 'diff', '--json']))
  assert.equal(compared.resources.version, bumpedVersion)
  assert.equal(minimalRun('installed CLI reports the bumped package version', ['--version']).trim(), bumpedVersion)
  assert.ok(compared.resources.entries.every((entry: {state: string}) => entry.state === 'same'))
  const customized = '.agents/skills/seed-maintain-docs/SKILL.md'
  const original = readFileSync(join(minimal, customized))
  writeFileSync(join(minimal, customized), original.toString() + '\nHost customization.\n')
  const reviewBefore = inventory(join(minimal, '.agents'))
  minimalRun('installed diff shows customization with a unified patch', ['resources', 'diff', customized], 0, '-Host customization.')
  assert.deepEqual(inventory(join(minimal, '.agents')), reviewBefore)
  writeFileSync(join(minimal, customized), original)
  const packagePage = 'packages/parser/README.md'
  writeDocsConfig(minimal, { include: ['README.md', packagePage, '.agents/**/*.md', 'AGENTS.md'], packageReadmes: { [packagePage]: 'package-library' } })
  const packageBody = '---\ndescription: Parser\nkind: package-library\n---\n# Parser\n\n## Summary\n\nWORDS\n\n## Table of Contents\n\n### Dev Note\n'
  put(minimal, packagePage, packageBody.replace('WORDS', 'word '.repeat(101).trim()))
  minimalRun('installed package rejects a 101-word Summary', ['lint', packagePage], 1, 'Summary has 101 words')
  put(minimal, packagePage, packageBody.replace('WORDS', 'word '.repeat(100).trim()))
  minimalRun('installed package accepts a 100-word Summary and ordinary project homepage', ['lint'])
  const upgradePage = 'docs/releases/parser.md'
  writeDocsConfig(minimal, { include: ['README.md', packagePage, 'docs/**/*.md', '.agents/**/*.md', 'AGENTS.md'], upgradeGuides: [upgradePage] })
  const guide = '---\nkind: upgrade-guide\ndescription: Parser\n---\n# Parser\n\n## Change\n\n## Migration\n'
  const atLimit = guide + '\n' + 'step '.repeat(500 - guide.trim().split(/\s+/u).length).trim() + '\n'
  put(minimal, upgradePage, atLimit)
  minimalRun('installed lint accepts a 500-word guide in the host release directory', ['lint', upgradePage])
  put(minimal, upgradePage, atLimit + '\nextra\n')
  minimalRun('installed lint rejects a 501-word guide', ['lint'], 1, 'Guide has 501 words')
  rmSync(join(minimal, upgradePage))
  put(minimal, 'docs/releases/other.md', '# Existing release note\n')
  minimalRun('directory lint catches a missing enrolled guide', ['lint', 'docs/releases'], 2, upgradePage)
  minimalRun('explicit root lint catches a missing enrolled guide', ['lint', '.'], 2, upgradePage)
  put(minimal, upgradePage, guide)
  const sharedReference = '.agents/references/documentation-standard.md'
  const sharedBytes = readFileSync(join(minimal, sharedReference))
  for (const path of ['.agents/references/i18n', '.agents/references/notes', '.agents/skills/seed-translate-docs', '.agents/skills/seed-notes-archive']) assert.ok(!existsSync(join(minimal, path)), `unselected resource copied: ${path}`)
  writeFileSync(join(minimal, sharedReference), sharedBytes.toString() + '\n[Broken](missing-shared-reference.md)\n')
  const sharedFinding = JSON.parse(minimalRun('quick-start checks shared references without adopting bilingual scope', ['lint', '--json'], 1))
  assert.ok(sharedFinding.diagnostics.some((d: {file: string; code: string}) => d.file === sharedReference && d.code === 'target'))
  writeFileSync(join(minimal, sharedReference), sharedBytes)
  assert.equal(readFileSync(join(minimal, 'README.md'), 'utf8'), existingReadme)
  for (const path of ['.git', 'wiki', '.agents/notes', 'README.zh.md']) assert.ok(!existsSync(join(minimal, path)), `minimal adoption unexpectedly created ${path}`)
  writeFileSync(join(minimal, 'README.md'), existingReadme + '\n[Broken](missing-guide.md)\n')
  const located = JSON.parse(minimalRun('quick-start maintenance identifies the file', ['lint', 'README.md', '--json'], 1))
  assert.ok(located.diagnostics.some((d: {file: string; code: string}) => d.file === 'README.md' && d.code === 'target'))
  writeFileSync(join(minimal, 'README.md'), existingReadme)
  minimalRun('quick-start repaired document', ['lint', 'README.md'])
  const skillPath = '.agents/skills/seed-find-simplifications/SKILL.md'
  const deliveredSkill = readFileSync(join(minimal, skillPath), 'utf8')
  const updatedParagraph = deliveredSkill.split('\n').find(line => line.startsWith('Three zero-call results'))!
  assert.ok(updatedParagraph)
  const localParagraph = 'Consult the local SDK owners before retiring a public registration API.'
  const oldSkill = deliveredSkill.replace(updatedParagraph, localParagraph)
  put(minimal, skillPath, oldSkill)
  minimalRun('repeat init preserves an existing host Skill', ['init'])
  assert.equal(readFileSync(join(minimal, skillPath), 'utf8'), oldSkill)
  // Reconcile the reviewed addition from the fresh installation with the host's local rule.
  put(minimal, skillPath, oldSkill.replace(localParagraph, localParagraph + '\n\n' + updatedParagraph))
  minimalRun('lint the refreshed host Skill', ['lint', skillPath])
  const refreshedSkill = readFileSync(join(minimal, skillPath), 'utf8')
  assert.ok(refreshedSkill.includes(localParagraph) && refreshedSkill.includes(updatedParagraph))
  const localRules = '# Host documentation rules\n\nKeep local instructions.\n'
  put(minimal, 'docs/AGENTS.md', localRules)
  minimalRun('quick-start repeat seed', ['init'])
  assert.equal(readFileSync(join(minimal, 'docs/AGENTS.md'), 'utf8'), localRules)
  assert.equal(readFileSync(join(minimal, 'AGENTS.md'), 'utf8'), hostRules)
  assert.equal(readFileSync(join(minimal, 'README.md'), 'utf8'), existingReadme)
  const invoke = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, directory, [process.execPath, cli, '--project', host, ...args], expected, diagnostic)
  invoke('help lists installed commands', ['--help'], 0, 'notes')
  invoke('unknown command fails', ['missing-command'], 2, 'unknown command')
  run('missing project argument fails', directory, [process.execPath, cli, '--project'], 2, 'argument missing')
  write('.agents/repo-seed-config.yml', 'checks: [docs]\n')
  invoke('missing declared scope fails', ['lint'], 2, 'repo-seed-config.yml')
  const incomplete = inventory(host)
  invoke('missing Docs configuration rejects init before delivery', ['init', '--no-agent-entry'], 2, 'docs must be an object')
  assert.deepEqual(inventory(host), incomplete)
  writeDocsConfig(host, { budgets: {} })
  writeDocsConfig(host, { include: ['README*.md'], ignore: [] })
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  write('README.zh.md', '# 宿主\n\n[English](README.md) | 中文\n\n正文。\n')
  invoke('external invocation checks selected host', ['lint'])
  write('README.md', readFileSync(join(host, 'README.md'), 'utf8') + '\n[Broken](missing.md)\n')
  invoke('host broken link is diagnosed', ['lint'], 1, 'missing.md')
  write('README.md', '# Host\n\nEnglish | [中文](README.zh.md)\n\nText.\n')
  writeHostConfig(host, { i18n: { include: ['README.md'], ignore: [], excluded: [] } })
  write('README.i18n.yaml', ['README.md', 'README.zh.md'].map(name => {
    const body = readFileSync(join(host, name));
    return `${name}: ${createHash('sha1').update(`blob ${body.length}\0`).update(body).digest('hex')}`
  }).join('\n') + '\n')
  invoke('read-only pairing works without Git', ['i18n', 'check', 'README.md'])
  run('initialize host Git', host, ['git', 'init', '--object-format=sha1', '-b', 'main'])
  run('author', host, ['git', 'config', 'user.name', 'Package acceptance'])
  run('email', host, ['git', 'config', 'user.email', 'package@example.invalid'])
  writeHostConfig(host, { i18n: { include: ['README.md'], ignore: [], excluded: [] } })
  invoke('explicit write records host pair', ['i18n', 'confirm', 'README.md'])
  invoke('read host pair', ['i18n', 'check', 'README.md'])
  run('stage host', host, ['git', 'add', '.'])
  run('commit recoverable baseline', host, ['git', 'commit', '-m', 'host baseline'])
  invoke('index input is the host index', ['i18n', 'check', '--cached', 'README.md'])
  const worktree = join(directory, 'linked worktree')
  run('create linked worktree', host, ['git', 'worktree', 'add', '-b', 'linked', worktree])
  run('linked worktree Git lookup', directory, [process.execPath, cli, '--project', worktree, 'i18n', 'check', 'README.md'])
  run('Git subdirectory is rejected', directory, [process.execPath, cli, '--project', join(host, '.agents'), 'i18n', 'check', '--cached'], 2, 'worktree root')
  // The target is supplied explicitly even when the caller is inside another Git repository.
  run('different caller Git does not capture target writes', seed, [process.execPath, cli, '--project', worktree, 'i18n', 'confirm', 'README.md'])
  const full = join(directory, 'default host')
  mkdirSync(full)
  const fullRun = (label: string, args: string[], expected = 0, diagnostic?: string) => run(label, directory, [process.execPath, cli, '--project', full, ...args], expected, diagnostic)
  run('initialize full host', full, ['git', 'init', '-b', 'main'])
  run('full host author', full, ['git', 'config', 'user.name', 'CLI acceptance'])
  run('full host email', full, ['git', 'config', 'user.email', 'cli@example.invalid'])
  run('establish full host baseline', full, ['git', 'commit', '--allow-empty', '-m', 'baseline'])
  const beforeDry = inventory(full)
  fullRun('default seed dry run', ['init', '--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki', '--dry-run'])
  assert.deepEqual(inventory(full), beforeDry)
  fullRun('explicit full selection installs fixed resources', ['init', '--checks', 'docs,wiki,notes,i18n', '--pack', 'codebase-wiki'])
  assert.match(readFileSync(join(full, 'AGENTS.md'), 'utf8'), /repo-seed:entry:start/)
  const templateNames = new Set(initTemplates.map(path => basename(path)))
  assert.deepEqual(Object.keys(inventory(full)).filter(path => templateNames.has(basename(path))), [], 'init templates must stay in the package')
  run('stage full host', full, ['git', 'add', '.'])
  run('commit full host', full, ['git', 'commit', '-m', 'adopt resources'])
  const initial = inventory(full)
  const aggregate = JSON.parse(fullRun('default host aggregate', ['lint', '--json']))
  assert.ok(aggregate.ran.includes('note-archive'))
  assert.ok(aggregate.ran.includes('translation-pairing'))
  assert.ok(!aggregate.ran.includes('translation-prompt'))
  assert.ok(aggregate.fileCount > 10)
  const invocationPolicy = '.agents/skills/seed-translate-docs/agents/openai.yaml'
  assert.deepEqual(readFileSync(join(full, invocationPolicy)), readFileSync(join(seed, 'modules/i18n/assets/skills/seed-translate-docs/agents/openai.yaml')))
  assert.equal(parseYaml(readFileSync(join(full, invocationPolicy), 'utf8')).policy.allow_implicit_invocation, false)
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
  assert.equal(promptSnapshot, readFileSync(join(seed, 'modules/i18n/tests/snapshots/translation-prompt-v4/request-response.expected.json'), 'utf8'))
  const fullConfigPath = join(full, '.agents/repo-seed-config.yml')
  const fullConfig = readFileSync(fullConfigPath)
  try {
    writeHostConfig(full, { i18n: { ...parseYaml(fullConfig.toString()).i18n, prompt: 'missing-prompt.md' } })
    fullRun('aggregate pairing runs independently of prompt checks', ['lint'])
    fullRun('separate prompt check rejects missing host prompt', ['i18n', 'check-prompt'], 2, 'missing-prompt.md')
  } finally {
    writeFileSync(fullConfigPath, fullConfig)
  }
  fullRun('read-only current corpus status', ['i18n', 'check', '--list'])
  fullRun('explicit archive baseline', ['lint', '--base', 'HEAD'])
  assert.deepEqual(inventory(full), initial, 'read-only checks changed files, index or refs')
  fullRun('repeated seed preserves host', ['init', '--pack', 'codebase-wiki'])
  assert.deepEqual(inventory(full), initial)
  fullRun('seal requires baseline', ['notes', 'seal'], 2, '--base')
  fullRun('invalid archive baseline is execution failure', ['notes', 'seal', '--base', 'missing-ref'], 2, 'cannot read baseline')
  fullRun('empty archive seal', ['notes', 'seal', '--base', 'HEAD'])
  writeHostConfig(full, { checks: ['docs', 'i18n'] })
  writeFileSync(join(full, '.agents/references/i18n/maintenance.md'), readFileSync(join(full, '.agents/references/i18n/maintenance.md'), 'utf8') + '\n[Broken](missing-target.md)\n')
  removeConfigSection(full, 'i18n')
  const partial = JSON.parse(fullRun('execution failure preserves independent findings', ['lint', '--json'], 2))
  assert.ok(partial.diagnostics.some((d: {message:string}) => d.message.includes('missing-target.md')))
  assert.ok(partial.failures.length > 0)
  assert.ok(!readdirSync(pkg).includes('migration'))
  assert.ok(existsSync(join(pkg, 'modules/notes/assets/references/notes/README.md')))
  assert.ok(!existsSync(join(host, 'scripts')), 'host checks must not require a scripts directory')
  {
    const installed = pkg
    assert.equal(lstatSync(installed).isSymbolicLink(), false)
    for (const entry of readdirSync(join(installer, 'node_modules'), { recursive: true, withFileTypes: true })) {
      if (!entry.isSymbolicLink()) continue
      const target = realpathSync(join(entry.parentPath, entry.name))
      assert.ok(target.startsWith(`${installer}/`), `Dependency escapes installation: ${target}`)
    }
    assert.equal(existsSync(join(installed, 'modules/writing/assets/skills')), true)
    assert.equal(existsSync(join(installed, 'modules/writing/assets/skills/codebase-wiki')), false)
    assert.equal(existsSync(join(installed, 'modules/writing/assets/skills/okf')), false)
    wikiChecks.push('real tarball and dependencies installed without workspace links; all asset paths and bytes match')
    const executable = join(installer, 'node_modules/.bin/repo-seed')
    function wikiRun(root: string, ...args: string[]): { code: number | null; result: Result } {
      const out = spawnSync(executable, ['--project', root, '--json', ...args], { cwd: directory, encoding: 'utf8', timeout: 30_000 })
      if (out.error) throw out.error
      assert.equal(out.stderr, '')
      results.push({ label: `Wiki ${relative(directory, root)}: ${args.join(' ')}`, status: out.status, output: out.stdout + out.stderr })
      return { code: out.status, result: JSON.parse(out.stdout) }
    }
    const host = join(directory, 'wiki host'); mkdirSync(host)
    const pack = join(installed, 'modules/wiki/assets/pack')
    const packFiles = files(pack)
    assert.deepEqual(packFiles, ['OVERVIEW.md', 'log.md'])
    const referenceSource = 'modules/wiki/assets/references/wiki'
    const referenceTarget = '.agents/references/wiki'
    const referenceFiles = files(join(installed, referenceSource))
    const requiredRules = ['SCHEMA.md', 'generate.md', 'refresh.md', ...['architecture', 'modules', 'flows', 'concepts', 'guides'].map(dir => `${dir}/SCHEMA.md`)]
    for (const file of requiredRules) assert.ok(referenceFiles.includes(file), `Missing Wiki reference: ${file}`)
    assert.ok(!referenceFiles.includes('entrance-snippet.md'), 'The old Wiki entrance guide must not ship')
    const contract = readFileSync(join(installed, referenceSource, 'SCHEMA.md'), 'utf8')
    const manualCommand = 'repo-seed init --dry-run --no-agent-entry'
    assert.match(contract, /^## Root integration$/m)
    assert.ok(contract.includes(manualCommand))
    for (const guide of ['docs/user/README.md', 'docs/user/README.zh.md']) {
      const text = readFileSync(join(installed, guide), 'utf8')
      assert.ok(text.includes(`${referenceTarget}/SCHEMA.md`), `${guide}: missing Wiki contract location`)
      assert.ok(text.includes(manualCommand), `${guide}: missing manual preview command`)
    }
    for (const contentDir of ['wiki', 'knowledge', 'docs/knowledge']) {
      const root = contentDir === 'wiki' ? host : join(directory, contentDir.replaceAll('/', '-'))
      mkdirSync(root, { recursive: true })
      put(root, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${contentDir}\npack: codebase-wiki\n`)
      const initial = snapshot(root)
      const preview = wikiRun(root, 'init', '--pack', 'codebase-wiki', '--dry-run')
      assert.equal(preview.code, 0); assert.deepEqual(snapshot(root), initial)
      const seeded = wikiRun(root, 'init', '--pack', 'codebase-wiki'); assert.equal(seeded.code, 0)
      const references = referenceFiles.map(file => join(referenceTarget, file))
      const resources = ['.agents/references/okf.md', ...references, ...packFiles.map(file => join(contentDir, file))]
      const entryFiles = ['.agents/README.md', '.agents/README.zh.md', '.agents/README.i18n.yaml']
      const expected = ['.agents/repo-seed-config.yml', ...resources].sort()
      assert.deepEqual(files(root), [...expected, 'AGENTS.md'].sort())
      assert.deepEqual(seeded.result.entries!.map(e => e.path).sort(), expected)
      assert.ok(seeded.result.entries!.every(e => e.kind === 'file' && e.action === (e.path === '.agents/repo-seed-config.yml' ? 'preserve' : 'created')))
      assert.equal(existsSync(join(root, '.belveth')), false)
      assert.equal(existsSync(join(root, '.agents/skills')), false)
      assert.equal(existsSync(join(root, '.agents/notes')), false)
      for (const file of entryFiles) assert.equal(existsSync(join(root, file)), false, file)
      assert.equal(seeded.result.agentEntry!.written, true)
      assert.deepEqual(readFileSync(join(root, '.agents/references/okf.md')), readFileSync(join(installed, 'modules/okf/assets/references/okf.md')))
      for (const file of packFiles) assert.deepEqual(readFileSync(join(root, contentDir, file)), readFileSync(join(pack, file)), file)
      const compared = wikiRun(root, 'resources', 'diff'); assert.equal(compared.code, 0)
      assert.deepEqual(compared.result.resources!.entries.map(e => e.path).sort(), ['.agents/references/okf.md', ...references].sort())
      assert.ok(compared.result.resources!.entries.every(e => e.state === 'same'))
      const links = checkResourceLinks(root, resources)
      const clean = wikiRun(root, 'lint'); assert.equal(clean.code, 0); assert.equal(clean.result.fileCount, 2)
      wikiChecks.push(`${contentDir}: only Wiki pages under content.dir, resource comparison matches delivered references, automatic root instructions, dry-run unchanged, ${links} local resource links/anchors resolve`)
    }
    const manual = join(directory, 'manual Wiki host')
    const contentDir = '工程 知识'
    const hostRules = '# Host instructions\n\nKeep project-specific rules.\n'
    put(manual, 'AGENTS.md', hostRules)
    put(manual, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${JSON.stringify(contentDir)}\npack: codebase-wiki\n`)
    const beforeManual = snapshot(manual)
    const preview = wikiRun(manual, 'init', '--dry-run', '--no-agent-entry')
    assert.equal(preview.code, 0)
    assert.equal(preview.result.agentEntry!.action, 'skip')
    const snippet = preview.result.guidance!.rootInstructions.snippet
    const printed = run('installed Wiki manual preview prints instructions', manual, [executable, 'init', '--dry-run', '--no-agent-entry'])
    assert.ok(printed.includes(snippet))
    assert.deepEqual(snapshot(manual), beforeManual)
    const seeded = wikiRun(manual, 'init', '--no-agent-entry')
    assert.equal(seeded.code, 0)
    assert.equal(seeded.result.guidance!.rootInstructions.snippet, snippet)
    assert.equal(readFileSync(join(manual, 'AGENTS.md'), 'utf8'), hostRules)
    const merged = `${hostRules}\n${snippet}\n`
    put(manual, 'AGENTS.md', merged)
    const destinations: string[] = []
    visit(unified().use(remarkParse).parse(merged), 'link', node => {
      destinations.push(node.url)
    })
    assert.deepEqual(destinations, [`${encodeURIComponent(contentDir)}/OVERVIEW.md`, `${referenceTarget}/SCHEMA.md#public-contract-and-task-routes`])
    assert.deepEqual(findViolations(join(manual, 'AGENTS.md'), anchorCache(), manual), [])
    const beforeRepeat = snapshot(manual)
    for (const args of [['init', '--dry-run'], ['init']]) {
      const repeated = wikiRun(manual, ...args)
      assert.equal(repeated.code, 0)
      assert.equal(repeated.result.agentEntry!.action, 'preserve')
      assert.equal(repeated.result.agentEntry!.written, false)
      assert.deepEqual(snapshot(manual), beforeRepeat)
    }
    wikiChecks.push('manual preview renders the configured Wiki links; manual delivery and repeat init preserve the merged root instructions')

    const missingTemplate = join(directory, 'missing Wiki template')
    put(missingTemplate, 'AGENTS.md', hostRules)
    const beforeMissingTemplate = snapshot(missingTemplate)
    const wikiTemplate = join(installed, 'modules/wiki/assets/init.md')
    const hiddenTemplate = join(directory, 'hidden Wiki template.md')
    renameSync(wikiTemplate, hiddenTemplate)
    try {
      const rejected = wikiRun(missingTemplate, 'init', '--checks', 'wiki', '--pack', 'codebase-wiki')
      assert.equal(rejected.code, 2)
      assert.equal(rejected.result.status, 'failed')
      assert.ok(rejected.result.failures.some(failure => failure.message.includes(wikiTemplate)))
      assert.deepEqual(snapshot(missingTemplate), beforeMissingTemplate)
      assert.equal(wikiRun(missingTemplate, 'init', '--checks', 'docs', '--dry-run').code, 0)
      assert.deepEqual(snapshot(missingTemplate), beforeMissingTemplate)
    } finally {
      renameSync(hiddenTemplate, wikiTemplate)
    }
    wikiChecks.push('a missing selected Wiki template identifies its path and leaves the host unchanged; Docs can still preview')

    for (const [file, body] of [
      ['wiki/OVERVIEW.md', '# User edited\n'],
      ['.agents/references/okf.md', '# User public contract\n'],
      [`${referenceTarget}/SCHEMA.md`, '# User Wiki contract\n'],
      [`${referenceTarget}/generate.md`, '# User generation method\n'],
      [`${referenceTarget}/refresh.md`, '# User refresh method\n'],
      [`${referenceTarget}/modules/SCHEMA.md`, '# User module rules\n'],
      [`${referenceTarget}/modules/frontmatter.yml`, 'description: User directory description\n'],
      [`${referenceTarget}/modules/templates/module-page.md`, '# User template\n'],
      ['AGENTS.md', '# User root instructions\n'],
    ]) put(host, file, body)
    const before = snapshot(host)
    assert.equal(wikiRun(host, 'init', '--no-agent-entry', '--dry-run').code, 0); assert.deepEqual(snapshot(host), before)
    const repeated = wikiRun(host, 'init', '--no-agent-entry'); assert.equal(repeated.code, 0)
    assert.ok(repeated.result.entries!.every(e => e.kind === 'file' && e.action === 'preserve'))
    assert.deepEqual(snapshot(host), before)
    wikiChecks.push('repeat seed and dry-run preserve edited knowledge, contracts, workflows, templates and root AGENTS')
    const bad = wikiRun(host, 'lint'); assert.equal(bad.code, 1)
    assert.equal(bad.result.fileCount, 2)
    assert.ok(bad.result.diagnostics!.some(d => d.code === 'frontmatter-required' && d.file === 'wiki/OVERVIEW.md'))
    writeFileSync(join(host, '.agents/repo-seed-config.yml'), 'content: [\n')
    const failed = wikiRun(host, 'lint'); assert.equal(failed.code, 2); assert.equal(failed.result.status, 'failed'); assert.ok(failed.result.failures.length)
    wikiChecks.push('lint positive, negative and configuration failure exit 0/1/2')
    const invalid = join(directory, 'invalid'); mkdirSync(invalid)
    for (const contentDir of ['.', './', 'wiki/..', 'docs/knowledge/../..', invalid]) {
      put(invalid, '.agents/repo-seed-config.yml', `checks: [wiki]\ncontent:\n  dir: ${JSON.stringify(contentDir)}\npack: codebase-wiki\n`)
      const before = snapshot(invalid)
      for (const args of [['init', '--dry-run'], ['init'], ['lint']]) {
        const rejected = wikiRun(invalid, ...args)
        assert.equal(rejected.code, 2, contentDir)
        assert.equal(rejected.result.status, 'failed')
        assert.match(rejected.result.failures[0].message, /content\.dir.*(?:subdirectory|project root)/i)
        assert.deepEqual(snapshot(invalid), before)
      }
    }
    wikiChecks.push('literal, normalized and absolute project-root content.dir values fail without writes')
  }
  assert.deepEqual(inventory(pkg), before, 'runtime modified the installed package')
  const portableFailure = await portable
  if (portableFailure) throw portableFailure
  complete = true
} finally {
  await portable
  writeReport(join(seed, '.artifacts/package-acceptance.json'), { ...source, complete, status: complete ? 'passed' : 'failed', at: new Date().toISOString(), node: process.version, platform: process.platform, tarballSha256, directory, wikiChecks, results })
  if (complete) rmSync(directory, { recursive: true })
  else console.error(`Failed package fixture retained: ${directory}`)
}
