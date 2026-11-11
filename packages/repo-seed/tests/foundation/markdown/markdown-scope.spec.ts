import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { markdownFiles } from '../../../src/foundation/checks/docs/markdown-scope.ts'
import { anchorCache, findViolations } from '../../../src/foundation/checks/docs/verify-md-links.ts'

const roots: string[] = []
afterEach(() => { for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true }) })

function fixture(manifest: unknown): string {
  const root = mkdtempSync(join(tmpdir(), 'markdown-scope-'))
  roots.push(root)
  mkdirSync(join(root, '.agents/config/docs'), { recursive: true })
  writeFileSync(join(root, '.agents/config/docs/markdown-scope.manifest.json'), JSON.stringify(manifest))
  return root
}

function write(root: string, path: string, text: string): void {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}

describe('host Markdown scope', () => {
  it('both public commands honor the same nondefault scope and preserve inbound checks', () => {
    const root = fixture({ include: ['handbook/**/*.md'], ignore: ['handbook/history/**'] })
    write(root, '.agents/config/config.yml', 'checks: [docs]\n')
    write(root, '.agents/config/docs/doc-budgets.manifest.json', '{}\n')
    const run = (_name: string) => {
      const result = spawnSync(process.execPath, [join(import.meta.dirname, '../../../dist/cli.js'), 'lint'], { cwd: root, encoding: 'utf8' })
      if (result.error) throw result.error
      return result
    }
    write(root, 'handbook/history/old.md', '# Evidence\n\n[Broken](missing-history.md)\ncontinued prose.\n')
    write(root, 'docs/outside.md', '[Broken](missing-outside.md)\ncontinued prose.\n')
    write(root, 'handbook/start.md', '[Evidence](history/old.md#evidence)\n')
    expect(run('links').status).toBe(0)
    expect(run('wrap').status).toBe(0)
    write(root, 'handbook/start.md', '[Broken](missing-handbook.md)\ncontinued prose.\n')
    const links = run('links')
    expect(links.status).toBe(1)
    expect(links.stdout).toContain('missing-handbook.md')
    const wrap = run('wrap')
    expect(wrap.status).toBe(1)
    expect(wrap.stdout).toContain('handbook/start.md:1')
    expect(wrap.stdout).toContain('hard-wrap')
    write(root, 'handbook/start.md', '[Evidence](history/old.md#missing-anchor)\n')
    const anchor = run('links')
    expect(anchor.status).toBe(1)
    expect(anchor.stdout).toContain('no such anchor in target')
  })

  it('scans host paths and leaves ignored history available to inbound links', () => {
    const root = fixture({ include: ['handbook/**/*.md'], ignore: ['handbook/history/**'] })
    write(root, 'handbook/start.md', '[Evidence](history/old.md#evidence)\n')
    write(root, 'handbook/history/old.md', '# Evidence\n\n[Dead history](missing.md)\n')
    write(root, 'docs/outside.md', '[Outside](missing.md)\n')
    const files = markdownFiles(root)
    expect(files.map(file => relative(root, file.abs))).toEqual(['handbook/start.md'])
    expect(findViolations(files[0]!.abs, anchorCache(), root)).toEqual([])
    write(root, 'handbook/history/old.md', '# Changed\n')
    expect(findViolations(files[0]!.abs, anchorCache(), root)).toMatchObject([{ reason: 'anchor' }])
  })

  it.each([
    [{ include: [], ignore: [] }, 'include must select'],
    [{ include: ['README.md'] }, 'ignore must be an array'],
    [{ include: ['README.md'], ignore: [false] }, 'ignore must be an array'],
    [{ include: ['README.md'], ignore: ['../outside/**'] }, 'does not model'],
  ])('rejects invalid scope configuration %j', (manifest, diagnostic) => {
    expect(() => markdownFiles(fixture(manifest))).toThrow(diagnostic)
  })
})
