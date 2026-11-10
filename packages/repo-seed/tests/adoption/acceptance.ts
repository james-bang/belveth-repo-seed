/** Validate the published manual adoption recipe on independent Python hosts; this is not an installer. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { packCli, installedCommand, materialFixture } from './package-install.ts'

import { capabilitySamples } from './fixtures/capability-samples.ts'
import { verifyContentLifecycle } from './content-lifecycle.ts'
import { verifyI18nLifecycle } from './i18n-lifecycle.ts'
import { lifecycleResults, type LifecycleHost } from './lifecycle-host.ts'
import { verifyEmptyNotesExit, verifyMonolingualNotes, verifyNotesLifecycle } from './notes-lifecycle.ts'

const seed = resolve(import.meta.dirname, '../..')
const temporary = mkdtempSync(join(tmpdir(), 'seed-adoption-'))
const results: { label: string; command: string[]; cwd: string; expected: number; status: number | null; output: string; stdout: string; stderr: string; input?: string; negativeControlCaught?: boolean }[] = []
const generatedDocuments: { host: string; template: string; output: string; facts: string[] }[] = []
const stableDeliveries: { host: string; files: number; projectConfiguration: string[]; identities: Record<string, string> }[] = []
const plan = JSON.parse(readFileSync(join(seed, 'tests/adoption/fixtures/materials.json'), 'utf8')) as {
  foundation: { files: string[]; checks: string[] }
  modules: Record<string, {  files: string[]; checks?: string[] }>
}
const tarball = packCli()
const materials = materialFixture()
const env = { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' }
let complete = false
const requestedCases = process.env.SEED_ADOPTION_CASES?.split(',')
const exercisedCases: string[] = []
function run(root: string, label: string, command: string[], expected = 0, diagnostic?: string, input?: string) {
  const result = spawnSync(command[0], command.slice(1), { cwd: root, env, encoding: 'utf8', input, maxBuffer: 8 * 1024 * 1024 })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ label, command, cwd: root, expected, status: result.status, output, stdout: result.stdout, stderr: result.stderr, ...(input === undefined ? {} : { input }) })
  assert.equal(result.status, expected, `${label}: ${output}`)
  if (diagnostic) assert.ok(output.includes(diagnostic), `${label}: expected ${diagnostic}: ${output}`)
  return output
}
function write(root: string, path: string, text: string) {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
function pair(root: string, path: string, en: string, zh: string) {
  const filename = path.split('/').at(-1)!
  const counterpart = filename.replace('.md', '.zh.md')
  write(root, path, en.replace('\n\n', `\n\nEnglish | [中文](${counterpart})\n\n`))
  write(root, path.replace('.md', '.zh.md'), zh.replace('\n\n', `\n\n[English](${filename}) | 中文\n\n`))
}
function check(root: string, label: string, expected = 0, diagnostic?: string) {
  return run(root, label, ['pnpm', 'run', 'test:docs'], expected, diagnostic)
}

try {
  for (const [name, modules] of [
    ['public', []],
    ['guide-mono', ['guide']],
    ['guide-i18n', ['guide', 'i18n']],
    ['reference-mono', ['reference']], ['reference-i18n', ['reference', 'i18n']],
    ['testing-mono', ['testing']], ['testing-i18n', ['testing', 'i18n']],
    ['postmortem-mono', ['postmortem']], ['postmortem-i18n', ['postmortem', 'i18n']],
    ['notes-mono', ['notes']], ['notes', ['notes', 'i18n']],
    ['full', Object.keys(plan.modules)],
    ['notes-empty', ['notes', 'i18n']],
  ] as const) {
    for (const adoptionPath of ['new', 'existing']) {
      if (requestedCases && !requestedCases.includes(`${adoptionPath}-${name}`)) continue
      exercisedCases.push(`${adoptionPath}-${name}`)
      const root = join(temporary, `${adoptionPath}-${name}`)
      mkdirSync(root)
      console.log(`Stable adoption: ${adoptionPath}-${name}`)
      cpSync(join(seed, 'tests/adoption/fixtures/python-host'), root, { recursive: true })
      const selected = new Set<string>(modules)
      const bilingual = selected.has('i18n')
      const history = new Map<string, Buffer>()
      const factPages = {
        'engineering/system.md': '# System facts\n\nThe CLI reads stdin JSON, calls summarize and prints count and total. Invalid input exits 2 with stderr and no stdout. No network or persistent data is owned. [Source](../report.py) owns behavior.\n',
        'engineering/CONTRIBUTING.md': '# Contributing\n\nUse Python 3 from the repository root. Run python3 -m unittest -v and python3 -m py_compile report.py. Documentation tools have a separate Node environment. No remote CI or installed hooks are claimed by this fixture.\n',
        'engineering/quality.md': '# Quality checks\n\nRun python3 -m unittest -v from the root. [Tests](../test_report.py) cover ordinary lists, empty input and invalid booleans/non-lists. Syntax compilation alone cannot detect the boolean defect. External consumers rely on the count/total keys, rejection and exit-2 contract.\n',
      }
      for (const [path, body] of Object.entries(factPages)) write(root, path, body)

      const originalAgents = '# Project rules\n\nPreserve integer validation. Run python3 -m unittest -v for business checks.\n'
      const originalReadme = '# Python report\n\nSummarize integer lists. Run `python3 -m unittest -v` for business tests.\n'
      const originalDecision = '# Integer input\n\nReject booleans. This decision predates documentation adoption.\n'
      const hostPackage = { name: 'python-report-host', private: true, scripts: { test: 'python3 -m unittest -v', lint: 'python3 -m py_compile report.py' } }
      write(root, 'package.json', JSON.stringify(hostPackage, null, 2) + '\n')
      write(root, 'AGENTS.md', originalAgents)
      write(root, 'README.md', originalReadme)
      write(root, '.gitignore', 'node_modules/\n__pycache__/\n.artifacts/\n')
      run(root, 'host baseline business tests', ['python3', '-m', 'unittest', '-v'], 0, 'OK')
      run(root, 'initialize independent host', ['git', 'init', '--object-format=sha1', '-b', 'main'])
      run(root, 'fixture identity', ['git', 'config', 'user.name', 'Seed acceptance'])
      run(root, 'fixture email', ['git', 'config', 'user.email', 'seed@example.invalid'])
      if (adoptionPath === 'existing') {
        if (selected.has('notes') && name !== 'notes-empty') {
          const stem = '.agents/notes/archived/process/2026-09-01-host-history'
          pair(root, stem + '.md', '# Agent Note: Host history\n\nStatus: implemented\nArchived: 2026-09-01\n\n## Decision\n\nCompleted fixture setup; no remaining unique decision constraint.\n', '# Agent Note: 宿主历史\n\nStatus: implemented\nArchived: 2026-09-01\n\n## 决定\n\n样例初始化已完成，没有剩余独立决定约束。\n')
          for (const suffix of ['.md', '.zh.md']) write(root, stem + suffix, readFileSync(join(root, stem + suffix), 'utf8').replace(/([^\n]+\n\n)(Status: implemented\nArchived: 2026-09-01\n\n)/, '$2$1'))
          write(root, stem + '.i18n.yaml', ['.md', '.zh.md'].map(suffix => {
            const bytes = readFileSync(join(root, stem + suffix))
            return `2026-09-01-host-history${suffix}: ${createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')}\n`
          }).join(''))
          const seals: Record<string, string> = {}
          for (const suffix of ['.md', '.zh.md', '.i18n.yaml']) seals['process/2026-09-01-host-history' + suffix] = 'sha256:' + createHash('sha256').update(readFileSync(join(root, stem + suffix))).digest('hex')
          write(root, '.agents/notes/archived/manifest.json', JSON.stringify({ version: 1, files: seals }, null, 2) + '\n')
          for (const path of [stem + '.md', stem + '.zh.md', stem + '.i18n.yaml', '.agents/notes/archived/manifest.json']) history.set(path, readFileSync(join(root, path)))
        }
        write(root, 'docs/rfc/integer-input.md', originalDecision)
        write(root, 'LICENSE', 'Existing project license: fixture ownership remains unchanged.\n')
        write(root, 'NOTICE', 'Existing project attribution.\n')
        run(root, 'stage existing project', ['git', 'add', '.'])
        run(root, 'commit existing project before adoption', ['git', 'commit', '-m', 'existing Python project and decision'])
      }

      const projectConfiguration = new Set([
        '.agents/config/docs/markdown-scope.manifest.json',
        ...(bilingual ? ['.agents/config/i18n/translation-pairing.manifest.json'] : []),
        ...(selected.has('notes') ? ['.agents/notes/archived/manifest.json'] : []),
      ])
      const stableFiles = new Map<string, Buffer>()
      const files = [...plan.foundation.files, ...[...selected].flatMap(module => plan.modules[module].files)]
      for (const path of new Set(files)) {
        if (path === 'LICENSE' || path === 'NOTICE') continue
        if (path === '.agents/notes/archived/manifest.json') {
          if (!existsSync(join(root, path))) write(root, path, '{"version":1,"files":{}}\n')
          continue
        }
        cpSync(join(materials, path), join(root, path), { recursive: true })
        const delivered = statSync(join(materials, path)).isDirectory()
          ? globSync(`${path}/**/*`, { cwd: materials }).filter(file => statSync(join(materials, file)).isFile())
          : [path]
        for (const file of delivered) {
          if (!projectConfiguration.has(file)) stableFiles.set(file, readFileSync(join(materials, file)))
        }
      }
      if (adoptionPath === 'new') {
        for (const path of ['LICENSE', 'NOTICE']) cpSync(join(seed, path), join(root, path))
      } else {
        write(root, 'NOTICE', readFileSync(join(root, 'NOTICE'), 'utf8') + '\n' + readFileSync(join(seed, 'NOTICE'), 'utf8') + '\n' + readFileSync(join(seed, 'LICENSE'), 'utf8'))
      }
      const retainedLicenses = readFileSync(join(root, 'LICENSE'), 'utf8') + readFileSync(join(root, 'NOTICE'), 'utf8')
      assert.ok(retainedLicenses.includes(readFileSync(join(seed, 'LICENSE'), 'utf8')))
      assert.ok(retainedLicenses.includes(readFileSync(join(seed, 'NOTICE'), 'utf8')))
      const checks = [...plan.foundation.checks, ...[...selected].flatMap(module => plan.modules[module].checks ?? [])]
      const scripts: Record<string, string> = { ...hostPackage.scripts, 'docs:lint': 'repo-seed lint' }
      for (const command of checks) scripts[command] = installedCommand(command)
      if (bilingual) {
        for (const command of ['gen-translation-brief', 'resolve-translation-pairing-conflicts']) scripts[command] = installedCommand(command)
      }
      scripts['test:docs'] = 'repo-seed lint' + (bilingual ? ' && repo-seed i18n check-prompt' : '')
      write(root, '.agents/config/config.yml', JSON.stringify({ checks: ['docs', ...(selected.has('notes') ? ['notes'] : []), ...(bilingual ? ['i18n'] : [])] }) + '\n')
      write(root, 'package.json', JSON.stringify({ ...hostPackage, type: 'module', devDependencies: { '@belveth/repo-seed': `file:${tarball}` }, scripts }, null, 2) + '\n')
      write(root, '.agents/config/docs/markdown-scope.manifest.json', JSON.stringify({
        include: ['README.md', 'AGENTS.md', 'docs/**/*.md', 'handbook/**/*.md', 'engineering/**/*.md', 'scripts/**/*.md', '.agents/**/*.md'],
        ignore: selected.has('notes') ? ['.agents/notes/archived/**/*.md'] : [],
      }, null, 2) + '\n')
      if (bilingual) write(root, '.agents/config/i18n/translation-pairing.manifest.json', JSON.stringify({ include: ['docs/AGENTS.md', ...['guide', 'reference', 'testing', 'postmortem'].filter(module => selected.has(module)).map(module => `docs/${module}/**/*.md`), 'handbook/**/*.md', ...(selected.has('notes') ? ['.agents/notes/proposed/**/*.md', '.agents/notes/implemented/**/*.md', '.agents/notes/rejected/**/*.md'] : []), 'engineering/methods.md'], ignore: selected.has('notes') ? ['.agents/notes/archived/**/*.md'] : [], excluded: selected.has('notes') ? ['.agents/notes/AGENTS.md', '.agents/notes/implemented/AGENTS.md'] : [] }, null, 2) + '\n')

      let routing = '\nUse [public documentation rules](docs/AGENTS.md). [Source](report.py) and [business tests](test_report.py) own behavior. Run `pnpm run test:docs` for documentation, `pnpm run docs:lint` for installed link checks; these commands are declared in [package.json](package.json). [Markdown scope](.agents/config/docs/markdown-scope.manifest.json) covers adopted reference materials and project documents.\n'
      if (selected.has('guide')) routing += '\nGuide is adopted. Read its [module entry](docs/guide/README.md) before writing or reviewing a guide, then execute the documented Python commands. Project guide navigation belongs in the root README.\n'
      if (bilingual) routing += '\ni18n is adopted for [the configured content scope](.agents/config/i18n/translation-pairing.manifest.json). Follow [bilingual maintenance](docs/i18n/README.md) for that scope. The root README and existing RFC remain monolingual.\n'
      else routing += '\nProject documents use English. The adopted reference materials retain their supplied language versions; project documents do not require translation or pairing records.\n'
      routing += '\nActual facts: [architecture](engineering/system.md), [contributor setup](engineering/CONTRIBUTING.md), [tests and compatibility](engineering/quality.md). Missing facts or commands must be reported before use; templates are not facts.\n'
      for (const module of ['reference', 'testing', 'postmortem']) if (selected.has(module)) routing += `\n${module} is adopted. Use its [module entry](docs/${module}/README.md); the root README owns project page navigation.\n`
      routing += '\nUse [simplification](.agents/skills/dsh-find-simplifications/SKILL.md), [validation selection](.agents/skills/dsh-pre-push-checks/SKILL.md) and [code review](.agents/skills/dsh-code-review/SKILL.md) with the actual engineering facts above.\n'
      if (selected.has('notes')) routing += '\nNotes is adopted for non-trivial changes. Read [Notes rules](.agents/notes/README.md) and the [archive workflow](.agents/skills/dsh-archive-agent-notes/SKILL.md); preserve existing history and run its three declared checks in test:docs. Active Notes follow the project language scope; archives use historical ignore and retain inbound-link checks.\n'
      if (adoptionPath === 'existing') routing += '\nUse the existing [decision owner](docs/rfc/integer-input.md) for the integer-input contract.\n'
      else routing += '\nThe source and tests establish current behavior. Record new rationale in the [project decision owner](engineering/decisions.md); do not infer historical decisions.\n'
      write(root, 'AGENTS.md', originalAgents + routing)
      write(root, 'engineering/decisions.md', '# Project decisions\n\nPreserve integer-only input, count/total output and exit-2 diagnostics. Source and tests establish these current compatibility obligations; this is fixture rationale, not imported product history.\n')
      write(root, 'README.md', originalReadme + '\n## Documentation\n\nUse the [project rules](AGENTS.md) and run `pnpm run test:docs`.\n')
      run(root, 'clean locked dependency installation', ['pnpm', 'install', '--offline'])
      run(root, 'stage adopted stable materials', ['git', 'add', '.'])
      run(root, 'commit adopted stable materials', ['git', 'commit', '-m', 'adopt stable documentation capabilities'])
      check(root, `${name} initial aggregate`)
      assert.ok(readFileSync(join(root, 'AGENTS.md'), 'utf8').startsWith(originalAgents))
      assert.ok(readFileSync(join(root, 'README.md'), 'utf8').startsWith(originalReadme))
      if (adoptionPath === 'existing') {
        run(root, 'preserved existing history and business source', ['git', 'diff', '--exit-code', 'HEAD^', '--', 'docs/rfc/integer-input.md', 'report.py', 'test_report.py', 'LICENSE'])
        assert.ok(readFileSync(join(root, 'NOTICE'), 'utf8').startsWith('Existing project attribution.\n'))
      }
      assert.equal(scripts.test, hostPackage.scripts.test)
      assert.equal(scripts.lint, hostPackage.scripts.lint)
      assert.ok(!scripts['verify-migration'])
      assert.ok(!existsSync(join(root, 'migration')))
      assert.ok(!existsSync(join(root, 'scripts')), 'manual adoption must not create host scripts')
      assert.ok(!existsSync(join(root, 'tests/adoption')))
      assert.ok(!existsSync(join(root, 'modules.json')))
      for (const [module, entry] of Object.entries(plan.modules)) {
        if (selected.has(module)) continue
        for (const path of entry.files) assert.ok(!existsSync(join(root, path)), `unselected ${module} delivered ${path}`)
        for (const command of entry.checks ?? []) assert.ok(!scripts[command], `unselected ${module} check ${command}`)
      }
      for (const [path, bytes] of history) assert.ok(readFileSync(join(root, path)).equals(bytes), `adoption overwrote history ${path}`)
      for (const [path, body] of Object.entries(factPages)) assert.equal(readFileSync(join(root, path), 'utf8'), body)

      run(root, 'preserved host test command', ['pnpm', 'test'], 0, 'OK')
      run(root, 'preserved host lint command', ['pnpm', 'run', 'lint'])
      run(root, 'installed tool invocation', ['pnpm', 'run', 'docs:lint'])

      const lifecycleHost: LifecycleHost = { seed, root, name: `${adoptionPath}-${name}`, selected: [...selected], stableFiles, run, write, check, markNegativeControl: () => { results.at(-1)!.negativeControlCaught = true }, lastResult: () => results.at(-1)! }
      if (name === 'notes-empty') {
        for (const [path, bytes] of stableFiles) assert.ok(readFileSync(join(root, path)).equals(bytes))
        stableDeliveries.push({ host: `${adoptionPath}-${name}`, files: stableFiles.size, projectConfiguration: [...projectConfiguration], identities: Object.fromEntries([...stableFiles].map(([path, content]) => [path, createHash('sha256').update(content).digest('hex')])) })
        verifyEmptyNotesExit(lifecycleHost)
        continue
      }

      const guide = 'docs/guide/report.md'
      const guideZh = 'docs/guide/report.zh.md'
      const guideMeta = 'docs/guide/report.i18n.yaml'
      const english = "# Generate a report\n\n## Summary\n\nGenerate a count and total from a JSON integer list with the Python CLI.\n\n## Table of Contents\n\n- [Prerequisites](#start)\n- [Run](#run)\n- [Invalid input](#invalid)\n- [Maintenance](#maintenance)\n\n<a id=\"start\"></a>\n\n## Prerequisites\n\nFor CLI users: install Python 3 and work from the repository root.\n\n<a id=\"run\"></a>\n\n## Run\n\n```sh\nprintf '[2, -1, 3]\\n' | python3 report.py\n```\n\nExpect count 3 and total 4.\n\n<a id=\"invalid\"></a>\n\n## Invalid input\n\nRun the CLI with `[true]` on stdin. It exits 2 with the integer-list diagnostic and no JSON result. Retry with `[]`; expect count 0 and total 0. These commands do not write files.\n\n<a id=\"maintenance\"></a>\n\n## Maintenance\n\n[Source](../../report.py) and [tests](../../test_report.py) own the behavior. Recheck this guide after CLI changes. Follow the [Guide contract](SCHEMA.md); the [project entry](../../README.md) owns navigation.\n\n## Dev Note\n\nNone.\n"
      const chinese = "# 生成报表\n\n## 摘要\n\n使用 Python CLI 计算 JSON 整数列表的数量与总和。\n\n## 目录\n\n- [前提](#start)\n- [运行](#run)\n- [非法输入](#invalid)\n- [维护](#maintenance)\n\n<a id=\"start\"></a>\n\n## 前提\n\n面向 CLI 用户：安装 Python 3，并在仓库根目录操作。\n\n<a id=\"run\"></a>\n\n## 运行\n\n```sh\nprintf '[2, -1, 3]\\n' | python3 report.py\n```\n\n预期数量为 3、总和为 4。\n\n<a id=\"invalid\"></a>\n\n## 非法输入\n\n运行 CLI，以 `[true]` 为 stdin。它返回 2 和整数列表诊断，不产生 JSON 结果。改用 `[]` 重试，预期数量与总和均为 0。这些命令不写文件。\n\n<a id=\"maintenance\"></a>\n\n## 维护\n\n[源码](../../report.py)和[测试](../../test_report.py)维护行为。CLI 变化后重新核对本指南。遵循 [Guide 契约](SCHEMA.zh.md)；[项目入口](../../README.md)负责导航。\n\n## 开发备注\n\n无。\n"
      if (selected.has('guide')) {
        if (bilingual) pair(root, guide, english, chinese)
        else write(root, guide, english)
        write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8') + '\nRead [Generate a report](docs/guide/report.md) for prerequisites, commands and recovery.\n')
        run(root, 'guide documented command', ['sh', '-c', readFileSync(join(root, guide), 'utf8').match(/```sh\n([\s\S]*?)\n```/)![1]], 0, '"total": 4')
        run(root, 'guide invalid-input diagnostic', ['python3', 'report.py'], 2, 'expected a JSON list of integers', '[true]')
        run(root, 'guide recovery command', ['python3', 'report.py'], 0, '"count": 0', '[]')
        if (bilingual) run(root, 'confirm new in-scope guide', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
        check(root, `${name} new guide aggregate`)
        run(root, 'stage project guide', ['git', 'add', '.'])
        run(root, 'commit recoverable guide', ['git', 'commit', '-m', 'document the Python report command'])
        const before = readFileSync(join(root, guide), 'utf8')
        write(root, guide, before.replace('[2, -1, 3]', '[2, -1, 4]').replace('total 4.', 'total 5.'))
        run(root, 'updated guide documented command', ['sh', '-c', readFileSync(join(root, guide), 'utf8').match(/```sh\n([\s\S]*?)\n```/)![1]], 0, '"total": 5')
        if (bilingual) {
          const beforeZh = readFileSync(join(root, guideZh), 'utf8')
          const beforeRecord = readFileSync(join(root, guideMeta), 'utf8')
          check(root, 'in-scope one-sided edit rejected', 1, 'out of sync')
          run(root, 'brief uses scoped recoverable baseline', ['pnpm', 'run', 'gen-translation-brief', guide], 0, 'total 4.')
          write(root, guideZh, beforeZh.replace('[2, -1, 3]', '[2, -1, 4]').replace('总和为 4。', '总和为 5。'))
          run(root, 'confirm maintained in-scope guide', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
          check(root, 'maintained scoped bilingual aggregate')
          const oldEnglish = beforeRecord.match(/^report\.md: ([a-f0-9]+)$/m)![1]
          const oldChinese = beforeRecord.match(/^report\.zh\.md: ([a-f0-9]+)$/m)![1]
          write(root, guide, run(root, 'recover scoped English blob', ['git', 'cat-file', 'blob', oldEnglish]))
          write(root, guideZh, run(root, 'recover scoped Chinese blob', ['git', 'cat-file', 'blob', oldChinese]))
          assert.equal(readFileSync(join(root, guide), 'utf8'), before)
          assert.equal(readFileSync(join(root, guideZh), 'utf8'), beforeZh)
          run(root, 'confirm restored scoped guide', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
          assert.equal(readFileSync(join(root, guideMeta), 'utf8'), beforeRecord)

          rmSync(join(root, guideZh))
          run(root, 'scoped missing counterpart rejected', ['pnpm', 'run', 'verify-translation-pairing', guide], 1, 'incomplete pair')
          write(root, guideZh, beforeZh)
          write(root, guideMeta, beforeRecord.replace(/^report\.md: [a-f0-9]+$/m, `report.md: ${'1'.repeat(40)}`))
          run(root, 'scoped unavailable baseline rejected', ['pnpm', 'run', 'gen-translation-brief', guide], 2, 'git cat-file')
          write(root, guideMeta, beforeRecord)
          run(root, 'scope excludes root confirmation', ['pnpm', 'run', 'verify-translation-pairing', '--write', 'README.md'], 2, 'not an in-scope pair')
          run(root, 'scope excludes root briefing', ['pnpm', 'run', 'gen-translation-brief', 'README.md'], 2, 'not an in-scope documentation pair')
          write(root, guideZh, beforeZh.replace('(SCHEMA.zh.md)', '(SCHEMA.md)'))
          run(root, 'record wrong-locale negative fixture', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
          run(root, 'scoped wrong-locale link rejected', ['pnpm', 'run', 'verify-translation-pairing', guide], 1, 'wrong locale')
          write(root, guideZh, beforeZh)
          write(root, guideMeta, beforeRecord)

          write(root, '.artifacts/merge/ancestor', beforeRecord)
          write(root, guide, before.replace('For CLI users:', 'For report CLI users:'))
          write(root, guideZh, beforeZh.replace('面向 CLI 用户：', '面向报表 CLI 用户：'))
          run(root, 'confirm current merge input', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
          write(root, '.artifacts/merge/current', readFileSync(join(root, guideMeta), 'utf8'))
          write(root, guide, before.replace('Recheck this guide after CLI changes.', 'Recheck this guide after CLI or validation changes.'))
          write(root, guideZh, beforeZh.replace('CLI 变化后重新核对本指南。', 'CLI 或校验规则变化后重新核对本指南。'))
          run(root, 'confirm other merge input', ['pnpm', 'run', 'verify-translation-pairing', '--write', guide])
          write(root, '.artifacts/merge/other', readFileSync(join(root, guideMeta), 'utf8'))
          const mergeCommand = [process.execPath, 'node_modules/@belveth/repo-seed/dist/cli.js', 'i18n', 'merge', '.artifacts/merge/ancestor', '.artifacts/merge/current', '.artifacts/merge/other']
          run(root, 'merge accepts configured Guide scope', [...mergeCommand, guideMeta])
          const mergedRecord = readFileSync(join(root, '.artifacts/merge/current'), 'utf8')
          write(root, guide, before.replace('For CLI users:', 'For report CLI users:').replace('Recheck this guide after CLI changes.', 'Recheck this guide after CLI or validation changes.'))
          write(root, guideZh, beforeZh.replace('面向 CLI 用户：', '面向报表 CLI 用户：').replace('CLI 变化后重新核对本指南。', 'CLI 或校验规则变化后重新核对本指南。'))
          write(root, guideMeta, mergedRecord)
          run(root, 'composed scoped merge record validates', ['pnpm', 'run', 'verify-translation-pairing', guide])
          run(root, 'merge rejects out-of-scope root record', [...mergeCommand, 'README.i18n.yaml'], 1, 'active bilingual documentation corpus')
        } else {
          assert.ok(!existsSync(join(root, guideZh)))
          assert.ok(!existsSync(join(root, guideMeta)))
        }
        check(root, `${name} updated guide aggregate`)
        const currentGuide = readFileSync(join(root, guide), 'utf8')
        write(root, guide, currentGuide + '\n[Broken](missing-guide-target.md)\n')
        check(root, 'adopted Guide directory broken link rejected', 1, 'missing-guide-target.md')
        write(root, guide, currentGuide + '\nA guide paragraph\nsplit across lines.\n')
        check(root, 'adopted Guide directory hard wrap rejected', 1, 'hard-wrapped')
        write(root, guide, currentGuide)
      } else {
        write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8') + '\nThe CLI rejects booleans and leaves its input unchanged.\n')
        check(root, 'public README update without optional capabilities')
        assert.ok(!existsSync(join(root, 'docs/guide')))
      }
      if (!bilingual) {
        assert.ok(!existsSync(join(root, 'docs/i18n')))
        assert.ok(!existsSync(join(root, 'scripts/i18n')))
        assert.ok(!scripts['verify-translation-pairing'])
      }
      assert.ok(!existsSync(join(root, 'README.zh.md')))
      assert.ok(!existsSync(join(root, 'README.i18n.yaml')))
      if (adoptionPath === 'existing') assert.equal(readFileSync(join(root, 'docs/rfc/integer-input.md'), 'utf8'), originalDecision)

      for (const [module, sample] of Object.entries(capabilitySamples)) {
        if (!selected.has(module)) continue
        const path = `docs/${module}/${sample.name}.md`
        if (bilingual) pair(root, path, sample.en, sample.zh)
        else write(root, path, sample.en)
        write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8') + `\nRead [${module} example](${path}).\n`)
        if (bilingual) run(root, `confirm ${module} example`, ['pnpm', 'run', 'verify-translation-pairing', '--write', path])
        check(root, `${module} complete sample`)
        const before = readFileSync(join(root, path), 'utf8')
        write(root, path, before + '\n[Broken](missing-content-target.md)\n')
        check(root, `${module} broken link rejected`, 1, 'missing-content-target.md')
        write(root, path, before + '\nHard wrapped\nparagraph.\n')
        check(root, `${module} formatting rejected`, 1, 'hard-wrapped')
        write(root, path, before)
        if (bilingual) {
          write(root, path, before + '\nRecheck after CLI changes.\n')
          check(root, `${module} one-sided change rejected`, 1, 'out of sync')
          const zhPath = path.replace('.md', '.zh.md')
          const beforeZh = readFileSync(join(root, zhPath), 'utf8')
          write(root, zhPath, beforeZh + '\nCLI 变化后重新核查。\n')
          run(root, `confirm ${module} maintenance`, ['pnpm', 'run', 'verify-translation-pairing', '--write', path])
          const currentZh = readFileSync(join(root, zhPath), 'utf8')
          rmSync(join(root, zhPath))
          run(root, `${module} incomplete pair rejected`, ['pnpm', 'run', 'verify-translation-pairing', path], 1, 'incomplete pair')
          write(root, zhPath, currentZh)
        } else {
          assert.ok(!existsSync(join(root, path.replace('.md', '.zh.md'))))
          assert.ok(!existsSync(join(root, path.replace('.md', '.i18n.yaml'))))
        }
        check(root, `${module} restored sample`)
      }
      if (selected.has('reference')) {
        const source = readFileSync(join(root, 'report.py'), 'utf8')
        run(root, 'subsystem ownership and failure guarantees', ['python3', '-c', 'from report import summarize; values=[2,-1,3]; result=summarize(values); assert values == [2,-1,3]; result["count"]=99; assert summarize(values)["count"] == 3; print("input retained; result independently owned")'], 0, 'input retained')
        write(root, 'report.py', source + '\n\ndef summarize_nonempty(values):\n    """Summarize an integer list; reject empty input with ValueError."""\n    result = summarize(values)\n    if result["count"] == 0:\n        raise ValueError("expected a nonempty integer list")\n    return result\n')
        run(root, 'new subsystem API is observable', ['python3', '-c', 'from report import summarize_nonempty; assert summarize_nonempty([2]) == {"count":1,"total":2}; print("new public behavior")'], 0, 'new public behavior')
        run(root, 'new subsystem API empty rejection', ['python3', '-c', 'from report import summarize_nonempty; summarize_nonempty([])'], 1, 'ValueError: expected a nonempty integer list')
        run(root, 'old tests alone miss new API documentation obligation', ['pnpm', 'test'], 0, 'OK')
        for (const [suffix, text] of [['.md', 'summarize_nonempty(values) delegates integer validation to summarize and additionally raises ValueError: expected a nonempty integer list for empty input. It returns the same count/total fields for nonempty lists; ownership and no-file-effect guarantees are unchanged.'], ['.zh.md', 'summarize_nonempty(values) 委托 summarize 校验整数，空输入额外触发 ValueError：expected a nonempty integer list。非空列表返回相同的 count/total 字段；数据归属与不写文件保证相同。']]) {
          if (suffix === '.zh.md' && !bilingual) continue
          const path = 'docs/reference/report' + suffix
          write(root, path, readFileSync(join(root, path), 'utf8').replace('<a id="evidence"></a>', `${text}\n\n<a id="evidence"></a>`))
        }
        if (bilingual) run(root, 'confirm new subsystem behavior reference', ['pnpm', 'run', 'verify-translation-pairing', '--write', 'docs/reference/report.md'])
        check(root, 'new public API reference maintained')
      }
      if (selected.has('guide')) {
        const before = run(root, 'cookbook initial file state', ['git', 'status', '--short', '--untracked-files=all'])
        const commands = [...readFileSync(join(root, 'docs/guide/check-input.md'), 'utf8').matchAll(/```sh\n([\s\S]*?)\n```/g)].map(match => match[1]!)
        assert.equal(commands.length, 3)
        run(root, 'cookbook documented rejection', ['sh', '-c', commands[0]!], 2, 'expected a JSON list of integers')
        assert.equal(results.at(-1)!.stdout, '')
        run(root, 'cookbook documented recovery', ['sh', '-c', commands[1]!], 0, '"count": 0')
        assert.equal(results.at(-1)!.stderr, '')
        assert.equal(run(root, 'cookbook CLI has no file effects', ['git', 'status', '--short', '--untracked-files=all']), before)
        run(root, 'cookbook repeated recovery', ['sh', '-c', commands[1]!], 0, '"total": 0')
        run(root, 'cookbook final independent tests', ['sh', '-c', commands[2]!], 0, 'OK')
      }
      {
        const original = readFileSync(join(root, 'report.py'), 'utf8')
        const injected = original.replace('type(value) is not int', 'not isinstance(value, int)')
        assert.notEqual(injected, original)
        write(root, 'report.py', injected)
        run(root, 'candidate defect diff for semantic review', ['git', 'diff', '--', 'report.py'], 0, 'not isinstance(value, int)')
        run(root, 'ordinary integer case misses boolean defect', ['python3', '-m', 'unittest', 'test_report.ReportTests.test_result'], 0, 'OK')
        run(root, 'syntax check misses boolean defect', ['pnpm', 'run', 'lint'])
        run(root, 'real CLI exposes accepted boolean', ['python3', 'report.py'], 0, '"total": 1', '[true]')
        run(root, 'boolean regression rejects candidate for correct reason', ['python3', '-m', 'unittest', 'test_report.ReportTests.test_reject_boolean'], 1, 'ValueError not raised')
        check(root, 'documentation checks do not prove business correctness')
        write(root, 'report.py', original)
        run(root, 'restored business suite', ['pnpm', 'test'], 0, 'OK')
        run(root, 'restored CLI rejection', ['python3', 'report.py'], 2, 'expected a JSON list of integers', '[true]')
        assert.equal(results.at(-1)!.stdout, '')
      }
      if (['reference', 'guide', 'testing'].some(module => selected.has(module))) {
        const facts = {
          architecture: {
            en: ['Python callers and stdin CLI users summarize integer lists locally. No network service or persistent store exists. [Source](../report.py) owns the public entry.', 'The CLI parses stdin JSON, calls summarize, then prints JSON. summarize returns count and total without changing the input. Invalid JSON or invalid values exit 2 with stderr and no result.', 'The actual [architecture owner](../engineering/system.md), [source](../report.py), [tests](../test_report.py) and [project decision owner](../engineering/decisions.md) maintain contracts and rationale. No extension registry is provided. Recheck this overview when composition changes.'],
            zh: ['Python 调用者与 stdin CLI 用户在本地汇总整数列表。没有网络服务或持久存储。[源码](../report.py)维护公开入口。', 'CLI 解析 stdin JSON，调用 summarize 并输出 JSON。summarize 返回 count 与 total，不修改输入。非法 JSON 或非法值以退出码 2 结束，输出 stderr 而无结果。', '实际[架构归属](../engineering/system.md)、[源码](../report.py)、[测试](../test_report.py)和[项目决定归属](../engineering/decisions.md)维护契约及理由。不提供扩展注册表。组成变化时重新核对本概述。'],
          },
          development: {
            en: ['Use Python 3 from the repository root. No third-party business package or startup service is required. Run python3 report.py with stdin [2,-1,3]; expect count 3 and total 4. A missing Python executable blocks execution.', 'Use [contributor instructions](../engineering/CONTRIBUTING.md), [testing instructions](../engineering/quality.md) and [project rules](../AGENTS.md) for commands, maintenance scope and decision lifecycle. Verify the current branch and comparison base before reviewing changes.', 'Run python3 -m unittest -v and python3 -m py_compile report.py from the root. Restore valid input after exit 2 and rerun. Documentation checks are separate. No installed hook, remote CI or nonlocal platform result is claimed.'],
            zh: ['使用 Python 3，从仓库根目录执行。无需第三方业务包或启动服务。运行 python3 report.py，以 [2,-1,3] 为 stdin，预期 count 3 和 total 4。Python 程序缺失会阻塞执行。', '使用[贡献说明](../engineering/CONTRIBUTING.md)、[测试说明](../engineering/quality.md)与[项目规则](../AGENTS.md)查询命令、维护范围及决定生命周期。审查变更前核实当前分支与比较基线。', '从根目录运行 python3 -m unittest -v 和 python3 -m py_compile report.py。退出码为 2 时修正输入后复跑。文档检查独立执行。不声称存在已安装 hook、远端 CI 或其他平台结果。'],
          },
          testing: {
            en: ['Run python3 -m unittest -v from the root. [Tests](../test_report.py) cover ordinary and empty lists plus boolean/non-list rejection; failure exits nonzero. The boolean regression detects the broader isinstance predicate. Documentation and tool type checks do not prove Python behavior.', 'The CLI uses stdin/stdout/stderr and writes no project files. Tests may create ignored bytecode caches. The acceptance fixture owns source restoration after defect injection. No port, credentials or external service is needed.', 'Current evidence covers this local Python runtime. [Quality instructions](../engineering/quality.md) own test scope. Semantic review checks missing guarantees and new interfaces; no coverage percentage, remote CI or untested platform support is inferred.'],
            zh: ['从根目录运行 python3 -m unittest -v。[测试](../test_report.py)覆盖普通、空列表及布尔值、非列表拒绝；失败返回非零状态。布尔值回归能够发现更宽泛的 isinstance 谓词。文档与工具类型检查不证明 Python 行为。', 'CLI 使用 stdin/stdout/stderr，不写项目文件。测试可能创建已忽略的字节码缓存。验收样例负责缺陷注入后的源码恢复。无需端口、凭据或外部服务。', '当前证据覆盖本地 Python 运行时。[质量说明](../engineering/quality.md)维护测试范围。语义审查检查遗漏保证与新增接口，不推断覆盖率、远端 CI 或未测试平台支持。'],
          },
        }
        const topicModules: Record<string, string> = { architecture: 'reference', development: 'guide', testing: 'testing' }
        for (const [topic, content] of Object.entries(facts)) {
          if (!selected.has(topicModules[topic]!)) continue
          for (const [locale, paragraphs] of Object.entries(content)) {
            if (locale === 'zh' && !bilingual) continue
            const suffix = locale === 'en' ? '.md' : '.zh.md'
            const template = `docs/${topicModules[topic]}/${topic}${suffix}`
            const output = `handbook/${topic}${suffix}`
            let body = readFileSync(join(root, template), 'utf8').replaceAll('../../AGENTS.md', '../AGENTS.md')
            const summaries: Record<string, { en: string; zh: string }> = {
              architecture: { en: 'The Python CLI validates stdin integer lists and returns count and total without persistent state.', zh: 'Python CLI 校验 stdin 整数列表，返回 count 与 total，不保留持久状态。' },
              development: { en: 'Contributors run the local Python CLI and business checks from the repository root.', zh: '贡献者从仓库根目录运行本地 Python CLI 与业务检查。' },
              testing: { en: 'Python tests check counts, totals and invalid-input rejection; documentation checks run separately.', zh: 'Python 测试检查数量、总和及非法输入拒绝，文档检查独立执行。' },
            }
            const summary = summaries[topic]![locale as 'en' | 'zh']
            body = body.replace(/^description: .*$/m, `description: "${summary}"`)
            body = body.replace(/(## (?:Summary|摘要)\n\n)[\s\S]*?(?=\n## (?:Table of Contents|目录))/, `$1${summary}\n`)
            body = body.replace(locale === 'en' ? /# Project (\w+) template/ : /# 项目(.+)模板/, locale === 'en' ? '# Project $1 facts' : '# 项目$1事实')
            body = body.replace(/(## (?:Template status|模板状态)\n\n)[\s\S]*?(?=\n<a id="section-2">)/, `$1${locale === 'en' ? 'Filled from verified Python host facts; the source template remains unchanged.' : '已依据核实的 Python 宿主事实填写；原模板保持不变。'}\n`)
            for (let index = 0; index < 3; index++) {
              const section = index + 2
              const next = section === 4 ? '## (?:Dev Note|开发备注)' : `<a id="section-${section + 1}">`
              body = body.replace(new RegExp(`(<a id="section-${section}"></a>\\n\\n## [^\\n]+\\n\\n)[\\s\\S]*?(?=\\n${next})`), `$1${paragraphs[index]}\n`)
            }
            if (!bilingual) body = body.replace(/^English \| \[中文\].*\n\n/m, '')
            assert.ok(!/Fill in |Template —|填写与|模板——|Trace one real input/.test(body), `unfilled template prompts in ${output}`)
            write(root, output, body)
            generatedDocuments.push({ host: `${adoptionPath}-${name}`, template, output, facts: ['report.py', 'test_report.py', ...Object.keys(factPages)] })
          }
          if (bilingual) run(root, `confirm generated ${topic} facts`, ['pnpm', 'run', 'verify-translation-pairing', '--write', `handbook/${topic}.md`])
          else assert.ok(!existsSync(join(root, `handbook/${topic}.i18n.yaml`)))
          write(root, 'README.md', readFileSync(join(root, 'README.md'), 'utf8') + `\nRead [${topic} facts](handbook/${topic}.md).\n`)
        }
        run(root, 'generated facts documented CLI', ['python3', 'report.py'], 0, '"total": 4', '[2,-1,3]')
        check(root, 'generated base facts aggregate')
        if (bilingual && selected.has('testing')) {
          const path = 'handbook/testing.md'
          const before = readFileSync(join(root, path), 'utf8')
          write(root, path, before.replace('Current evidence covers', 'Executed evidence covers'))
          check(root, 'generated fact one-sided maintenance rejected', 1, 'out of sync')
          const zhPath = 'handbook/testing.zh.md'
          write(root, zhPath, readFileSync(join(root, zhPath), 'utf8').replace('当前证据覆盖', '已执行证据覆盖'))
          run(root, 'confirm generated fact maintenance', ['pnpm', 'run', 'verify-translation-pairing', '--write', path])
          check(root, 'generated fact maintenance restored')
        }
      }
      { // Shared methods are available in every foundation host.
        const original = readFileSync(join(root, 'report.py'), 'utf8')
        write(root, 'report.py', original + '\n\ndef unused_report_alias(values):\n    return summarize(values)\n')
        run(root, 'simplification candidate consumer inventory', ['git', 'grep', '-n', 'unused_report_alias', '--', 'report.py', 'test_report.py'], 0, 'def unused_report_alias')
        write(root, 'report.py', original)
        run(root, 'remove unused alias while preserving compatibility', ['pnpm', 'test'], 0, 'OK')
        const en = '# Development method exercise\n\n## Findings\n\nSimplification: the injected unused_report_alias has no caller in source or tests and can be removed. Keep summarize, count/total keys, exact integer validation and exit-2 diagnostics: the CLI and tests consume them. An external supported API could not be removed from local nonuse alone; this alias exists only in the disposable exercise.\n\nValidation selection: python3 -m unittest test_report.ReportTests.test_reject_boolean detects the candidate isinstance regression; ordinary integer tests and syntax compilation pass with it. Run the full business suite after restoration and documentation checks for prose separately. No installed hook or remote CI result is assumed.\n\nCode review: report.py broadens integer validation to accept bool, so stdin [true] incorrectly succeeds with total 1. The rejection test fails with ValueError not raised. Restore exact type validation. The source diff, real CLI and targeted regression substantiate the blocker.\n\nMissing architecture, test command or decision-owner bindings would block a supported conclusion and must be reported, not filled from templates. An unselected Notes or i18n obligation is invalid; selected maintenance rules come from [project instructions](../AGENTS.md). No PR was published by this exercise.\n'
        const zh = '# 开发方法演练\n\n## 结论\n\n精简分析：注入的 unused_report_alias 在源码和测试中没有调用者，可以删除。保留 summarize、count/total 字段、精确整数校验和退出码 2 诊断，CLI 与测试依赖它们。外部受支持 API 不能仅凭本地无人调用就删除；本别名只存在于可丢弃演练。\n\n验证选择：python3 -m unittest test_report.ReportTests.test_reject_boolean 能发现候选 isinstance 回归，普通整数测试和语法编译在缺陷下通过。恢复后运行完整业务套件，正文另外执行文档检查。不假定已安装 hook 或远端 CI 结果。\n\n代码审查：report.py 将整数校验放宽到 bool，使 stdin [true] 错误地成功并产生 total 1。拒绝测试报 ValueError not raised，应恢复精确类型校验。源码差异、真实 CLI 与定向回归支持这个阻断结论。\n\n缺失架构、测试命令或决定归属绑定时无法支持结论，应报告缺口，不从模板补造事实。未采用 Notes 或 i18n 时不能要求其义务；选定维护规则来自[项目指令](../AGENTS.md)。演练没有发布 PR。\n'
        if (bilingual) {
          pair(root, 'engineering/methods.md', en, zh)
          run(root, 'confirm method exercise record', ['pnpm', 'run', 'verify-translation-pairing', '--write', 'engineering/methods.md'])
        } else write(root, 'engineering/methods.md', en)
        check(root, 'method exercise documentation')
      }
      if (selected.has('notes')) {
        const noteFiles = bilingual ? ['.md', '.zh.md', '.i18n.yaml'] : ['.md']
        const noteBodies = bilingual ? ['.md', '.zh.md'] : ['.md']
        const proposed = '.agents/notes/proposed/process/2026-09-16-local-checks'
        const implemented = proposed.replace('/proposed/', '/implemented/')
        const archived = proposed.replace('/proposed/', '/archived/')
        const noteEnglish = '# Agent Note: Local checks\n\nStatus: proposed\n\n## Problem\n\nThe fixture needs reproducible checks.\n\n## Proposal\n\nRun local business tests.\n\n## Alternatives considered\n\nExternal service: unavailable in the isolated fixture.\n\n## Acceptance criteria\n\nThe Python tests pass.\n\n## Risks\n\nThis is an exercise, not product history.\n'
        const noteChinese = '# Agent Note: 本地检查\n\nStatus: proposed\n\n## 问题\n\n样例需要可重复的检查。\n\n## 提案\n\n运行本地业务测试。\n\n## 曾考虑的替代方案\n\n外部服务：隔离样例不可用。\n\n## 验收标准\n\nPython 测试通过。\n\n## 风险\n\n这是演练，不是产品历史。\n'
        if (bilingual) pair(root, proposed + '.md', noteEnglish, noteChinese)
        else write(root, proposed + '.md', noteEnglish)
        if (bilingual) for (const suffix of noteBodies) {
          const body = readFileSync(join(root, proposed + suffix), 'utf8')
          write(root, proposed + suffix, body.replace(/([^\n]+\n\n)(Status: proposed\n\n)/, '$2$1'))
        }
        if (bilingual) run(root, 'confirm proposed note', ['pnpm', 'run', 'verify-translation-pairing', '--write', proposed + '.md'])
        check(root, 'proposed note aggregate')
        if (bilingual) {
          write(root, proposed + '.zh.md', readFileSync(join(root, proposed + '.zh.md'), 'utf8').replace('样例需要可重复的检查。', '本地样例需要可重复的检查。'))
          run(root, 'Chinese-first Note edit requires counterpart synchronization', ['pnpm', 'run', 'verify-translation-pairing', proposed + '.md'], 1, 'out of sync')
          write(root, proposed + '.md', readFileSync(join(root, proposed + '.md'), 'utf8').replace('The fixture needs reproducible checks.', 'The local fixture needs reproducible checks.'))
          run(root, 'confirm reviewed Chinese-first Note update', ['pnpm', 'run', 'verify-translation-pairing', '--write', proposed + '.md'])
        }
        mkdirSync(dirname(join(root, implemented)), { recursive: true })
        for (const suffix of noteFiles) renameSync(join(root, proposed + suffix), join(root, implemented + suffix))
        for (const suffix of noteBodies) {
          write(root, implemented + suffix, readFileSync(join(root, implemented + suffix), 'utf8')
            .replace('Status: proposed', 'Status: implemented').replace('## Proposal', '## Decision').replace('## Acceptance criteria', '## Consequences').replace('## Risks', '## Testing')
            .replace('## 提案', '## 决定').replace('## 验收标准', '## 后果').replace('## 风险', '## 测试')
            .replace('Run local business tests.', 'The fixture runs local business tests.').replace('运行本地业务测试。', '样例运行本地业务测试。')
            .replace('This is an exercise, not product history.', 'The isolated Python tests pass; no remote service is covered.').replace('这是演练，不是产品历史。', '隔离 Python 测试通过，未覆盖远端服务。'))
        }
        if (bilingual) run(root, 'confirm implemented note', ['pnpm', 'run', 'verify-translation-pairing', '--write', implemented + '.md'])
        check(root, 'implemented note aggregate')
        const partial = implemented.replace('local-checks', 'input-compatibility')
        for (const suffix of noteBodies) {
          const body = readFileSync(join(root, implemented + suffix), 'utf8').replaceAll('2026-09-16-local-checks', '2026-09-16-input-compatibility')
          write(root, partial + suffix, body + (suffix === '.md'
            ? '\n## Surviving obligations\n\nThe setup exercise is complete, but callers still rely on boolean rejection and count/total output. Keep this decision active as a partial supersession; [current behavior](../../../../report.py) and [compatibility facts](../../../../engineering/quality.md) retain these obligations.\n'
            : '\n## 剩余义务\n\n初始化演练已完成，但调用者仍依赖布尔值拒绝及 count/total 输出。这是部分替代，应保留活动决定；[当前行为](../../../../report.py)与[兼容事实](../../../../engineering/quality.md)继续承担这些义务。\n'))
        }
        if (bilingual) run(root, 'confirm partially superseded decision kept active', ['pnpm', 'run', 'verify-translation-pairing', '--write', partial + '.md'])
        const rejected = proposed.replace('/proposed/', '/rejected/').replace('local-checks', 'broader-integers')
        for (const suffix of noteBodies) {
          const body = readFileSync(join(root, implemented + suffix), 'utf8')
            .replaceAll('2026-09-16-local-checks', '2026-09-16-broader-integers')
            .replace('Status: implemented', 'Status: rejected — bool must not be accepted as int')
            .replace('## Decision', '## Proposal').replace('## 决定', '## 提案')
            .replace('The fixture runs local business tests.', 'Use isinstance for integer validation.').replace('样例运行本地业务测试。', '使用 isinstance 校验整数。')
          write(root, rejected + suffix, body + (suffix === '.md'
            ? '\n## Retention judgment\n\nKeep this rejected proposal: accepting bool as int remains a tempting compatibility mistake, demonstrated by the boolean rejection test.\n'
            : '\n## 保留判断\n\n保留此拒绝提案：将 bool 当作 int 接受仍是容易重犯的兼容错误，布尔值拒绝测试证明它。\n'))
        }
        if (bilingual) run(root, 'confirm rejected guardrail retained', ['pnpm', 'run', 'verify-translation-pairing', '--write', rejected + '.md'])
        const obsolete = rejected.replace('broader-integers', 'duplicate-local-checks')
        for (const suffix of noteBodies) write(root, obsolete + suffix, readFileSync(join(root, rejected + suffix), 'utf8')
          .replaceAll('2026-09-16-broader-integers', '2026-09-16-duplicate-local-checks')
          .replace('Status: rejected — bool must not be accepted as int', 'Status: rejected — duplicate local fixture proposal; current owner retains all rationale')
          .replace('Use isinstance for integer validation.', 'Create a second copy of the local test-command record.')
          .replace('使用 isinstance 校验整数。', '为本地测试命令建立第二份记录。')
          .replace('Keep this rejected proposal: accepting bool as int remains a tempting compatibility mistake, demonstrated by the boolean rejection test.', 'Delete this duplicate: the current local-check owner retains the complete reason and alternatives; this copy adds no independent guardrail.')
          .replace('保留此拒绝提案：将 bool 当作 int 接受仍是容易重犯的兼容错误，布尔值拒绝测试证明它。', '删除此重复记录：当前本地检查归属保留完整理由及备选方案，本副本没有独立防误价值。'))
        if (bilingual) run(root, 'confirm obsolete duplicate rejection', ['pnpm', 'run', 'verify-translation-pairing', '--write', obsolete + '.md'])
        for (const suffix of noteFiles) rmSync(join(root, obsolete + suffix))
        check(root, 'partial supersession and rejected retention/deletion')
        run(root, 'stage implemented note', ['git', 'add', '.'])
        run(root, 'commit implemented note', ['git', 'commit', '-m', 'record isolated local test decision'])
        mkdirSync(dirname(join(root, archived)), { recursive: true })
        for (const suffix of noteFiles) renameSync(join(root, implemented + suffix), join(root, archived + suffix))
        for (const suffix of noteBodies) write(root, archived + suffix, readFileSync(join(root, archived + suffix), 'utf8').replace('Status: implemented\n', 'Status: implemented\nArchived: 2026-09-16\n'))
        const basename = archived.split('/').at(-1)!
        if (bilingual) write(root, archived + '.i18n.yaml', ['.md', '.zh.md'].map(suffix => {
          const bytes = readFileSync(join(root, archived + suffix))
          const hash = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
          return `${basename}${suffix}: ${hash}\n`
        }).join(''))
        run(root, 'seal archived note', ['pnpm', 'run', 'verify-archived-agent-notes', '--write'])
        check(root, 'archived note aggregate')
        run(root, 'stage sealed archive', ['git', 'add', '.'])
        run(root, 'commit sealed archive', ['git', 'commit', '-m', 'archive completed fixture decision'])
        const frozen = readFileSync(join(root, archived + '.md'), 'utf8')
        write(root, archived + '.md', frozen + '\nUnauthorized change.\n')
        run(root, 'frozen archive modification rejected', ['pnpm', 'run', 'verify-archived-agent-notes'], 1, 'sealed content hash changed')
        const archiveChecker = 'node_modules/@belveth/repo-seed/src/notes/verify-archived-agent-notes.ts'
        const archiveSource = readFileSync(join(root, archiveChecker), 'utf8')
        write(root, archiveChecker, 'export function checkArchive(){process.exit(0)}\n')
        assert.throws(() => run(root, 'disabled archive checker negative control', ['pnpm', 'run', 'verify-archived-agent-notes'], 1, 'sealed content hash changed'), /disabled archive checker negative control/)
        results.at(-1)!.negativeControlCaught = true
        write(root, archiveChecker, archiveSource)
        write(root, archived + '.md', frozen)
        run(root, 'restored frozen archive accepted', ['pnpm', 'run', 'verify-archived-agent-notes'])
        const preservedSeals = history.get('.agents/notes/archived/manifest.json')
        if (preservedSeals) {
          const before = JSON.parse(preservedSeals.toString()).files
          const after = JSON.parse(readFileSync(join(root, '.agents/notes/archived/manifest.json'), 'utf8')).files
          for (const [path, hash] of Object.entries(before)) assert.equal(after[path], hash)
          for (const [path, bytes] of history) if (!path.endsWith('manifest.json')) assert.ok(readFileSync(join(root, path)).equals(bytes))
        }
        if (bilingual) {
          const dependencyPath = 'node_modules/@belveth/repo-seed/src/i18n/verify-translation-pairing.ts'
          const dependencyBytes = readFileSync(join(root, dependencyPath))
          rmSync(join(root, dependencyPath))
          run(root, 'missing installed command fails', ['pnpm', 'run', 'verify-translation-pairing'], 1, 'MODULE_NOT_FOUND')
          writeFileSync(join(root, dependencyPath), dependencyBytes)
          run(root, 'restored installed command', ['pnpm', 'run', 'verify-translation-pairing'])
        }

      }
      if (bilingual) {
        const path = selected.has('guide') ? 'docs/guide/report.md' : 'engineering/methods.md'
        const before = readFileSync(join(root, path), 'utf8')
        write(root, path, before + '\nUnconfirmed change.\n')
        const checker = 'node_modules/@belveth/repo-seed/src/i18n/verify-translation-pairing.ts'
        run(root, 'pairing checker rejects actual one-sided drift', ['pnpm', 'run', 'verify-translation-pairing', path], 1, 'out of sync')
        const checkerSource = readFileSync(join(root, checker), 'utf8')
        write(root, checker, checker.includes('pairing') ? 'export function checkPairing(){process.exit(0)}\n' : 'export function checkLinks(){process.exit(0)}\n')
        assert.throws(() => run(root, 'disabled pairing checker negative control', ['pnpm', 'run', 'verify-translation-pairing', path], 1, 'out of sync'), /disabled pairing checker negative control/)
        results.at(-1)!.negativeControlCaught = true
        write(root, checker, checkerSource)
        write(root, path, before)
      }
      const currentReadme = readFileSync(join(root, 'README.md'), 'utf8')
      write(root, 'README.md', currentReadme + '\n[Broken](missing-adoption-target.md)\n')
      check(root, 'public broken link rejected', 1, 'missing-adoption-target.md')
      const checker = 'node_modules/@belveth/repo-seed/src/markdown/verify-md-links.ts'
      const checkerSource = readFileSync(join(root, checker), 'utf8')
      write(root, checker, checker.includes('pairing') ? 'export function checkPairing(){process.exit(0)}\n' : 'export function checkLinks(){process.exit(0)}\n')
      assert.throws(() => run(root, 'stable disabled link checker negative control', ['pnpm', 'run', 'verify-md-links'], 1, 'missing-adoption-target.md'), /stable disabled link checker negative control/)
      results.at(-1)!.negativeControlCaught = true
      write(root, checker, checkerSource)
      write(root, 'README.md', currentReadme + '\nA paragraph\nsplit across lines.\n')
      check(root, 'public hard wrap rejected', 1, 'hard-wrapped')
      write(root, 'README.md', currentReadme)
      const currentAgents = readFileSync(join(root, 'AGENTS.md'), 'utf8')
      write(root, 'AGENTS.md', currentAgents + '\n' + 'overflow '.repeat(2000) + '\n')
      check(root, 'public budget overflow rejected', 1, 'AGENTS.md:')
      assert.ok(results.at(-1)!.output.includes('exceeds the 1950-word ceiling'))
      write(root, 'AGENTS.md', currentAgents)
      check(root, `${name} restored aggregate`)
      for (const [path, content] of stableFiles) {
        assert.ok(readFileSync(join(root, path)).equals(content), `${adoptionPath}-${name} rewrote stable delivery ${path}`)
      }
      stableDeliveries.push({ host: `${adoptionPath}-${name}`, files: stableFiles.size, projectConfiguration: [...projectConfiguration], identities: Object.fromEntries([...stableFiles].map(([path, content]) => [path, createHash('sha256').update(content).digest('hex')])) })
      run(root, 'stage maintained project documents', ['git', 'add', '.'])
      if (run(root, 'pending project maintenance checkpoint', ['git', 'status', '--porcelain']).trim()) {
        run(root, 'commit maintained project documents', ['git', 'commit', '-m', 'maintain project documents with selected capabilities'])
      }
      run(root, 'clean stable host after exercises', ['git', 'diff', '--exit-code'])
      assert.equal(run(root, 'no untracked or staged host residue', ['git', 'status', '--porcelain']), '')
      if (name === 'public' || name === 'full') verifyContentLifecycle(lifecycleHost)
      if (name === 'guide-i18n') verifyI18nLifecycle(lifecycleHost)
      if (name === 'notes') verifyNotesLifecycle(lifecycleHost)
      if (name === 'notes-mono') verifyMonolingualNotes(lifecycleHost)
    }
  }

  assert.ok(exercisedCases.length, 'no adoption cases selected')
  if (requestedCases) assert.deepEqual([...new Set(requestedCases)].sort(), exercisedCases.sort(), 'unknown adoption case')
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, '.artifacts/adoption-acceptance.json'), JSON.stringify({ complete, node: process.version, requestedCases: requestedCases ?? null, exercisedCases, manifestHash: createHash('sha256').update(readFileSync(join(seed, 'tests/adoption/fixtures/materials.json'))).digest('hex'), temporary, stableDeliveries, generatedDocuments, lifecycleResults, results }, null, 2) + '\n')
  if (complete) rmSync(temporary, { recursive: true, force: true })
  else console.error(`Adoption fixture retained: ${temporary}`)
}
