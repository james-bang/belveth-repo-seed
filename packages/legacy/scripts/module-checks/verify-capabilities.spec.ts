import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { verifyCapabilities } from './verify-capabilities.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'capability-check-'))
  roots.push(root)
  mkdirSync(join(root, 'migration'), { recursive: true })
  mkdirSync(join(root, 'scripts/module-checks'), { recursive: true })
  mkdirSync(join(root, 'scripts/repository'), { recursive: true })
  mkdirSync(join(root, 'scripts/markdown'), { recursive: true })
  mkdirSync(join(root, 'tests/adoption'), { recursive: true })
  cpSync(resolve(import.meta.dirname, 'verify-capabilities.ts'), join(root, 'scripts/module-checks/verify-capabilities.ts'))
  cpSync(resolve(import.meta.dirname, '../repository/repo-files.ts'), join(root, 'scripts/repository/repo-files.ts'))
  for (const file of ['markdown.ts', 'conditional-links.ts']) cpSync(resolve(import.meta.dirname, '../markdown', file), join(root, 'scripts/markdown', file))
  symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(root, 'node_modules'), 'dir')
  mkdirSync(join(root, 'tools'))
  writeFileSync(join(root, 'tools/check.ts'), 'export {}\n')
  writeFileSync(join(root, 'content.md'), '# Content\n')
  const manifest: { managed: { include: string[]; exceptions: { path: string; reason: string }[] }; foundation: { requires?: string[]; files: string[]; checks: string[] }; modules: Record<string, { requires: string[]; files: string[]; checks: string[] }> } = {
    managed: { include: ['tools/**/*', 'content/**/*', 'content.md', 'scripts/**/*', 'tests/adoption/**/*'], exceptions: [{ path: 'scripts/module-checks/verify-capabilities.ts', reason: 'Seed checker fixture.' }] },
    foundation: { files: ['tools', 'scripts/repository', 'scripts/markdown'], checks: ['check'] },
    modules: { content: { requires: [], files: ['content.md'], checks: [] } },
  }
  const pkg = { type: 'module', scripts: { check: 'tsx tools/check.ts' } }
  const verify = () => {
    writeFileSync(join(root, 'modules.json'), JSON.stringify(manifest))
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg))
    const violations = verifyCapabilities(root)
    const result = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), 'scripts/module-checks/verify-capabilities.ts'], { cwd: root, encoding: 'utf8' })
    expect(result.error).toBeUndefined()
    expect(result.status).toBe(violations.length ? 1 : 0)
    for (const violation of violations) expect(result.stderr).toContain(violation)
    return violations
  }
  return { root, manifest, pkg, verify }
}

test('current seed declaration is valid', () => expect(verifyCapabilities(resolve(import.meta.dirname, '../..'))).toEqual([]))
test('minimal valid declaration', () => expect(fixture().verify()).toEqual([]))
test('specialist links allow only their exact optional owner, never other foundation links or imports', () => {
  const f = fixture()
  const skill = '.agents/skills/dsh-archive-agent-notes/SKILL.md'
  mkdirSync(join(f.root, '.agents/skills/dsh-archive-agent-notes'), { recursive: true })
  mkdirSync(join(f.root, '.agents/notes'), { recursive: true })
  writeFileSync(join(f.root, '.agents/notes/README.md'), '# Notes\n')
  writeFileSync(join(f.root, skill), '[Conditional Notes](../../notes/README.md)\n')
  f.manifest.foundation.files.push(skill)
  f.manifest.modules.notes = { requires: [], files: ['.agents/notes/README.md'], checks: [] }
  expect(f.verify()).toEqual([])
  writeFileSync(join(f.root, 'tools/ordinary.md'), '[Notes](../.agents/notes/README.md)\n')
  expect(f.verify().join('\n')).toContain('foundation -> notes')
  rmSync(join(f.root, 'tools/ordinary.md'))
  f.manifest.modules.notes.files = []
  f.manifest.modules.content.files.push('.agents/notes/README.md')
  expect(f.verify().join('\n')).toContain('foundation -> content')
  f.manifest.modules.content.files.pop()
  f.manifest.modules.notes.files = ['.agents/notes/README.md']
  writeFileSync(join(f.root, 'tools/check.ts'), "import '../.agents/notes/README.md'\n")
  expect(f.verify().join('\n')).toContain('foundation -> notes')
})
test('unknown required module identifies owner and missing dependency', () => {
  const f = fixture(); f.manifest.modules.content.requires = ['missing']
  expect(f.verify()).toContain('content: unknown dependency missing')
})
test('cycle identifies its dependency path', () => {
  const f = fixture(); f.manifest.modules.content.requires = ['content']
  expect(f.verify()).toContain('content: dependency cycle content -> content')
})
test('missing material identifies delivery path', () => {
  const f = fixture(); f.manifest.modules.content.files = ['missing.md']
  expect(f.verify()).toContain('content: missing delivery path missing.md')
})
test('expanded directory cannot share file ownership with another module', () => {
  const f = fixture(); f.manifest.modules.content.files.push('tools/check.ts')
  expect(f.verify()).toContain('content: duplicate delivery tools/check.ts; already owned by foundation')
})
test('declared check must exist', () => {
  const f = fixture(); f.manifest.modules.content.checks = ['missing']
  expect(f.verify()).toContain('content: declared check missing is absent from package.json')
})
test('local check entry must be delivered by the required closure', () => {
  const f = fixture(); f.pkg.scripts.check = 'tsx other/check.ts'
  expect(f.verify()).toContain('foundation: check check entry other/check.ts is not delivered by its required closure')
})
test('foundation checks cannot silently depend on optional content', () => {
  const f = fixture(); f.manifest.foundation.files = []; f.manifest.modules.content.files.push('tools')
  expect(f.verify()).toContain('foundation: check check entry tools/check.ts is not delivered by its required closure')
})

test('disabled capability checker cannot turn an invalid fixture green', () => {
  const f = fixture()
  f.manifest.modules.content.requires = ['missing']
  expect(f.verify()).toContain('content: unknown dependency missing')
  writeFileSync(join(f.root, 'scripts/module-checks/verify-capabilities.ts'), 'process.exit(0)\n')
  expect(() => f.verify()).toThrow()
})

test.each(['scripts/unclaimed.ts', 'content/unclaimed.md', 'tests/adoption/unclaimed.ts', '.agents/skills/new/SKILL.md'])('discovers undeclared managed material %s', path => {
  const f = fixture()
  f.manifest.managed.include.push('.agents/skills/**/*')
  mkdirSync(join(f.root, path, '..'), { recursive: true })
  writeFileSync(join(f.root, path), '')
  expect(f.verify()).toContain(`managed: unowned material ${path}`)
})

test('a finite non-delivery exception needs an explicit reason and cannot also be delivered', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'scripts/README.md'), '# Seed overview\n')
  f.manifest.managed.exceptions.push({ path: 'scripts/README.md', reason: 'Seed maintenance overview.' })
  expect(f.verify()).toEqual([])
  f.manifest.managed.exceptions[1].reason = ''
  expect(f.verify()).toContain('managed: exception scripts/README.md must name one file and a reason')
  f.manifest.managed.exceptions[1] = { path: 'scripts/**/*', reason: 'Too broad.' }
  expect(f.verify()).toContain('managed: exception scripts/**/* must name one file and a reason')
  f.manifest.managed.exceptions[1] = { path: 'tools/check.ts', reason: 'Claimed exception.' }
  expect(f.verify()).toContain('managed: exception tools/check.ts is also owned by foundation')
})

test('foundation cannot declare an upper dependency to excuse an import', () => {
  const f = fixture()
  f.manifest.foundation.requires = ['content']
  mkdirSync(join(f.root, 'content'))
  writeFileSync(join(f.root, 'content/upper.ts'), '', { flag: 'w' })
  f.manifest.modules.content.files.push('content/upper.ts')
  writeFileSync(join(f.root, 'tools/check.ts'), "import '../content/upper.ts'\n")
  const violations = f.verify()
  expect(violations).toContain('foundation: must not require upper capability content')
  expect(violations.join('\n')).toContain('foundation: tools/check.ts:1 import ../content/upper.ts targets content/upper.ts owned by content; outside required closure [foundation] (foundation -> content)')
})

test.each([
  "import '../content/upper.ts'",
  "export * from '../content/upper.ts'",
  "export type Upper = import('../content/upper.ts').Upper",
  "export { value } from '../content/upper.ts'",
  "void import('../content/upper.ts')",
  'void import(`../content/upper.ts`)',
])('checks executed TypeScript edge: %s', source => {
  const f = fixture()
  mkdirSync(join(f.root, 'content'))
  writeFileSync(join(f.root, 'content/upper.ts'), 'export const value = 1\n')
  f.manifest.modules.content.files.push('content/upper.ts')
  writeFileSync(join(f.root, 'tools/check.spec.ts'), `${source}\n`)
  expect(f.verify().join('\n')).toContain('foundation: tools/check.spec.ts:1 import ../content/upper.ts targets content/upper.ts owned by content; outside required closure [foundation] (foundation -> content)')
})

test('ignores fixture strings, fenced examples and computed runtime paths', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'tools/check.spec.ts'), `const sample = "import '../content/missing.ts'"\nconst path = './computed.ts'\nvoid import(path)\nexport {}\n`)
  writeFileSync(join(f.root, 'content.md'), '# Content\n\n```md\n[example](missing.md)\n```\n\n`[example](missing.md)`\n\n[external](https://example.com)\n')
  expect(f.verify()).toEqual([])
})

test('allows transitive dependencies and resolves JS specifiers to TypeScript sources', () => {
  const f = fixture()
  mkdirSync(join(f.root, 'content'))
  writeFileSync(join(f.root, 'content/leaf.ts'), 'export const value = 1\n')
  writeFileSync(join(f.root, 'content/middle.ts'), "export * from './leaf.js'\n")
  writeFileSync(join(f.root, 'content/entry.ts'), "import './leaf.js'\n")
  f.manifest.modules.leaf = { requires: [], files: ['content/leaf.ts'], checks: [] }
  f.manifest.modules.middle = { requires: ['leaf'], files: ['content/middle.ts'], checks: [] }
  f.manifest.modules.content.requires = ['middle']
  f.manifest.modules.content.files.push('content/entry.ts')
  expect(f.verify()).toEqual([])
})

test('a missing static import identifies the source and target', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'tools/check.ts'), "import './missing.ts'\n")
  expect(f.verify()).toContain('foundation: tools/check.ts:1 import ./missing.ts has missing local target tools/missing.ts')
})

test.each([
  ['import', 'migration/private.ts'], ['link', 'migration/private.ts'],
  ['import', 'scripts/module-checks/private.ts'], ['link', 'scripts/module-checks/private.ts'],
  ['import', 'tests/adoption/private.ts'], ['link', 'tests/adoption/private.ts'],
])('rejects a %s into %s even when it is declared as delivered', (kind, target) => {
  const f = fixture()
  writeFileSync(join(f.root, target), 'export {}\n')
  f.manifest.foundation.files.push(target)
  if (kind === 'import') writeFileSync(join(f.root, 'tools/check.ts'), `import '../${target}'\n`)
  else writeFileSync(join(f.root, 'content.md'), `[private](${target})\n`)
  expect(f.verify().join('\n')).toContain(`targets seed maintenance ${target}; capabilities must not depend on seed maintenance`)
})

test.each(['scripts/module-checks', 'tests/adoption'])('a symlink cannot expose %s as delivered content', directory => {
  const f = fixture()
  writeFileSync(join(f.root, `${directory}/private.md`), '# Private\n')
  f.manifest.managed.exceptions.push({ path: `${directory}/private.md`, reason: 'Seed maintenance fixture.' })
  symlinkSync(join(f.root, `${directory}/private.md`), join(f.root, 'private.md'))
  writeFileSync(join(f.root, 'content.md'), '[Private](private.md)\n')
  expect(f.verify().join('\n')).toContain(`targets seed maintenance ${directory}/private.md; capabilities must not depend on seed maintenance`)
})

test('Markdown reference definitions report an undeclared capability dependency', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'tools/rule.md'), '[Content][rule]\n\n[rule]: ../content.md#content\n')
  expect(f.verify()).toContain('foundation: tools/rule.md:3 link ../content.md#content targets content.md owned by content; outside required closure [foundation] (foundation -> content)')
})

test('directory links check all actual delivered owners', () => {
  const f = fixture()
  mkdirSync(join(f.root, 'content'))
  writeFileSync(join(f.root, 'content/rule.md'), '# Rule\n')
  writeFileSync(join(f.root, 'content/other.md'), '# Other\n')
  f.manifest.modules.content.files.push('content/rule.md')
  f.manifest.modules.other = { requires: [], files: ['content/other.md'], checks: [] }
  writeFileSync(join(f.root, 'content.md'), '[Rules](content/)\n')
  expect(f.verify()).toContain('content: content.md:1 link content/ targets content owned by other; outside required closure [foundation, content] (content -> other)')
  f.manifest.modules.content.requires = ['other']
  expect(f.verify()).toEqual([])
})

test('unowned maintenance links do not become dependencies merely because the target exists', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'maintenance.md'), '# Maintenance\n')
  writeFileSync(join(f.root, 'content.md'), '[Maintenance](maintenance.md)\n')
  expect(f.verify()).toContain('content: content.md:1 link maintenance.md targets maintenance.md without delivered ownership')
})

test('Markdown permits host root task binding and same-module bilingual navigation', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'AGENTS.md'), '# Host\n')
  writeFileSync(join(f.root, 'content.zh.md'), '[English](content.md)\n')
  writeFileSync(join(f.root, 'content.md'), '[Host](AGENTS.md)\n\n[中文](content.zh.md)\n\n[This page](?mode=read#content)\n')
  f.manifest.modules.content.files.push('content.zh.md')
  expect(f.verify()).toEqual([])
})

test.each([
  '[Private](migration/private.md)',
  '[Private](/migration/private.md)',
  '[Private](migration/%70rivate.md?mode=read#private)',
])('rejects stable links into seed maintenance: %s', link => {
  const f = fixture()
  writeFileSync(join(f.root, 'migration/private.md'), '# Private\n')
  writeFileSync(join(f.root, 'content.md'), `${link}\n`)
  expect(f.verify().join('\n')).toContain('targets seed maintenance migration/private.md; capabilities must not depend on seed maintenance')
})

test('host preflight CLI requires all three explicit parameters', () => {
  const result = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), resolve(import.meta.dirname, 'verify-capabilities.ts'), '--host', '.', '--retain', ''], { encoding: 'utf8' })
  expect(result.status).toBe(1)
  expect(result.stderr).toContain('requires --host <git-root> --retain <comma-separated capabilities or empty string> --base <trusted-commit-sha>')
})


test('an existing directory without a module entry is not a resolved import', () => {
  const f = fixture()
  mkdirSync(join(f.root, 'tools/directory'))
  writeFileSync(join(f.root, 'tools/directory/rule.ts'), 'export {}\n')
  writeFileSync(join(f.root, 'tools/check.ts'), "import './directory'\n")
  expect(f.verify()).toContain('foundation: tools/check.ts:1 import ./directory has no resolvable local module entry at tools/directory')
})


test('root-directory navigation reports assembly ownership without scanning the repository as a module', () => {
  const f = fixture()
  writeFileSync(join(f.root, 'content.md'), '[Root](./)\n')
  expect(f.verify()).toContain('content: content.md:1 link ./ targets the host repository root without delivered ownership; bind tasks through AGENTS.md')
})
