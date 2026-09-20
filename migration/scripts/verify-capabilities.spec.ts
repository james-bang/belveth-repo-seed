import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { verifyCapabilities } from './verify-capabilities.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'capability-check-'))
  roots.push(root)
  mkdirSync(join(root, 'migration/scripts'), { recursive: true })
  mkdirSync(join(root, 'scripts/shared'), { recursive: true })
  cpSync(resolve(import.meta.dirname, 'verify-capabilities.ts'), join(root, 'migration/scripts/verify-capabilities.ts'))
  cpSync(resolve(import.meta.dirname, '../../scripts/shared/repo-files.ts'), join(root, 'scripts/shared/repo-files.ts'))
  mkdirSync(join(root, 'tools'))
  writeFileSync(join(root, 'tools/check.ts'), 'export {}\n')
  writeFileSync(join(root, 'content.md'), '# Content\n')
  const manifest = { foundation: { files: ['tools'], checks: ['check'] }, modules: { content: { requires: [] as string[], files: ['content.md'], checks: [] as string[] } } }
  const pkg = { type: 'module', scripts: { check: 'tsx tools/check.ts' } }
  const verify = () => {
    writeFileSync(join(root, 'migration/modules.json'), JSON.stringify(manifest))
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg))
    const violations = verifyCapabilities(root)
    const result = spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), 'migration/scripts/verify-capabilities.ts'], { cwd: root, encoding: 'utf8' })
    expect(result.error).toBeUndefined()
    expect(result.status).toBe(violations.length ? 1 : 0)
    for (const violation of violations) expect(result.stderr).toContain(violation)
    return violations
  }
  return { root, manifest, pkg, verify }
}

test('current seed declaration is valid', () => expect(verifyCapabilities(resolve(import.meta.dirname, '../..'))).toEqual([]))
test('minimal valid declaration', () => expect(fixture().verify()).toEqual([]))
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
  writeFileSync(join(f.root, 'migration/scripts/verify-capabilities.ts'), 'process.exit(0)\n')
  expect(() => f.verify()).toThrow()
})
