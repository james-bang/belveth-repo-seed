/** Runnable keyless snapshot for the assembled translation request and consumed response. */

import { materialFixture } from '../../../tests/acceptance/adoption/package-install.ts'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { execFile } from 'node:child_process'
import { access, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const execFileAsync = promisify(execFile)
const root = resolve(import.meta.dirname, '../../..')
const project = mkdtempSync(join(tmpdir(), 'seed-prompt-'))
beforeAll(() => materialFixture(project, ['docs', 'i18n']))
afterAll(() => rmSync(project, { recursive: true, force: true }))
const expected = join(root, 'foundation/tests/i18n/snapshots/translation-prompt-v4/request-response.expected.json')
const refreshing = process.env.DSH_SNAPSHOT === 'record' || process.env.DSH_SNAPSHOT === 'refresh'

describe('translation prompt runnable snapshot', () => {
  it('assembles the reviewed examples and consumes a recorded new-pair response', async () => {
    const { stdout, stderr } = await execFileAsync(process.execPath, [
      join(root, 'dist/cli.js'), '--project', project, 'i18n', 'check-prompt',
      '--snapshot',
    ], { cwd: root, maxBuffer: 4 * 1024 * 1024 })
    expect(stderr).toBe('')
    expect(() => {
      JSON.parse(stdout)
    }).not.toThrow()
    if (refreshing) {
      await mkdir(dirname(expected), { recursive: true })
      await writeFile(expected, stdout)
    } else {
      await access(expected)
    }
    await expect(stdout).toMatchFileSnapshot(expected)
  })
})
