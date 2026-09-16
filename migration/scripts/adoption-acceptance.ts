/** Validate the published manual adoption recipe on independent Python hosts; this is not an installer. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const seed = resolve(import.meta.dirname, '../..')
const temporary = mkdtempSync(join(tmpdir(), 'seed-adoption-'))
const results: { label: string; command: string[]; cwd: string; expected: number; status: number | null; output: string; input?: string; negativeControlCaught?: boolean }[] = []
const plan = JSON.parse(readFileSync(join(seed, 'migration/modules.json'), 'utf8')) as {
  foundation: { files: string[]; checks: string[] }
  modules: Record<string, { requires: string[]; files: string[]; checks?: string[] }>
}
const seedPackage = JSON.parse(readFileSync(join(seed, 'package.json'), 'utf8'))
const env = { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' }
let complete = false
function run(root: string, label: string, command: string[], expected = 0, diagnostic?: string, input?: string) {
  const result = spawnSync(command[0], command.slice(1), { cwd: root, env, encoding: 'utf8', input, maxBuffer: 8 * 1024 * 1024 })
  if (result.error) throw result.error
  const output = result.stdout + result.stderr
  results.push({ label, command, cwd: root, expected, status: result.status, output, ...(input === undefined ? {} : { input }) })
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
function confirm(root: string) {
  for (const path of globSync(['README.md', 'docs/**/*.md', 'scripts/**/README.md', 'scripts/i18n/merge-setup.md', '.agents/notes/README.md'], { cwd: root })) {
    if (!path.endsWith('.zh.md') && existsSync(join(root, path.replace('.md', '.zh.md')))) {
      run(root, `confirm ${path}`, [process.execPath, '--import', 'tsx', 'scripts/i18n/verify-translation-pairing.ts', '--write', path])
    }
  }
}
function check(root: string, label: string, expected = 0, diagnostic?: string) {
  return run(root, label, ['pnpm', 'run', 'test:docs'], expected, diagnostic)
}

try {
  for (const [name, modules] of [
    ['notes', ['notes']],
    ['guide', ['guide']],
    ['full', Object.keys(plan.modules)],
    ['methods', ['development-methods']],
  ] as const) {
    for (const adoptionPath of ['new', 'existing']) {
      const root = join(temporary, `${adoptionPath}-${name}`)
      mkdirSync(root)
      console.log(`Adoption: ${adoptionPath}-${name}`)
      cpSync(join(seed, 'migration/scripts/fixtures/python-host'), root, { recursive: true })
      const hostPackage = { name: 'python-report-host', private: true, scripts: { test: 'python3 -m unittest -v', lint: 'python3 -m py_compile report.py' } }
      write(root, 'package.json', JSON.stringify(hostPackage, null, 2) + '\n')
      run(root, 'host baseline business tests', ['python3', '-m', 'unittest', '-v'], 0, 'OK')
      write(root, '.gitignore', 'node_modules/\n__pycache__/\n.artifacts/\n')
      run(root, 'initialize independent host', ['git', 'init', '--object-format=sha1', '-b', 'main'])
      run(root, 'fixture identity', ['git', 'config', 'user.name', 'Seed acceptance'])
      run(root, 'fixture email', ['git', 'config', 'user.email', 'seed@example.invalid'])
      const originalAgents = '# Project rules\n\nPreserve integer validation. Run python3 -m unittest -v for business checks.\n'
      write(root, 'AGENTS.md', originalAgents)
      pair(root, 'README.md', '# Python report\n\nSummarize integer lists. Run `python3 -m unittest -v` for business tests.\n', '# Python 报表\n\n汇总整数列表，运行 `python3 -m unittest -v` 验证业务。\n')
      const originalReadme = readFileSync(join(root, 'README.md'), 'utf8')
      const originalChinese = readFileSync(join(root, 'README.zh.md'), 'utf8')
      if (adoptionPath === 'existing') {
        pair(root, 'docs/rfc/integer-input.md', '# Integer input\n\nThe project rejects boolean values. This record predates documentation adoption.\n', '# 整数输入\n\n项目拒绝布尔值；本记录早于文档工具接入。\n')
        write(root, 'LICENSE', 'Existing project license: fixture ownership remains unchanged.\n')
        write(root, 'NOTICE', 'Existing project attribution.\n')
        run(root, 'stage existing project', ['git', 'add', '.'])
        run(root, 'commit existing project before adoption', ['git', 'commit', '-m', 'existing Python project and decision'])
      }
      const selected = new Set<string>(modules)
      for (const module of selected) for (const dependency of plan.modules[module].requires) selected.add(dependency)
      const files = [...plan.foundation.files, ...[...selected].flatMap(module => plan.modules[module].files)]
      for (const path of new Set(files)) {
        if (path !== 'LICENSE' && path !== 'NOTICE') cpSync(join(seed, path), join(root, path), { recursive: true })
      }
      if (adoptionPath === 'new') {
        for (const path of ['LICENSE', 'NOTICE']) cpSync(join(seed, path), join(root, path))
      } else {
        write(root, 'NOTICE', readFileSync(join(root, 'NOTICE'), 'utf8') + '\n' + readFileSync(join(seed, 'NOTICE'), 'utf8') + '\n' + readFileSync(join(seed, 'LICENSE'), 'utf8'))
      }
      const retainedLicenses = readFileSync(join(root, 'LICENSE'), 'utf8') + readFileSync(join(root, 'NOTICE'), 'utf8')
      assert.ok(retainedLicenses.includes(readFileSync(join(seed, 'LICENSE'), 'utf8')))
      assert.ok(retainedLicenses.includes(readFileSync(join(seed, 'NOTICE'), 'utf8')))
      assert.ok(!existsSync(join(root, 'migration/upstream')))
      for (const path of ['pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'vitest.config.ts']) cpSync(join(seed, path), join(root, path))
      const checks = [...plan.foundation.checks, ...[...selected].flatMap(module => plan.modules[module].checks ?? [])]
      const scripts: Record<string, string> = { ...hostPackage.scripts, 'docs:lint': 'tsc --noEmit', 'docs:test:tools': 'vitest run' }
      for (const command of [...checks, 'gen-translation-brief', 'resolve-translation-pairing-conflicts']) scripts[command] = seedPackage.scripts[command]
      scripts['test:docs'] = checks.map(command => `pnpm run ${command}`).join(' && ')
      write(root, 'package.json', JSON.stringify({ ...seedPackage, ...hostPackage, scripts }, null, 2) + '\n')
      write(root, '.gitignore', 'node_modules/\n__pycache__/\n.artifacts/\n')
      write(root, 'AGENTS.md', originalAgents + '\nUse [documentation rules](docs/AGENTS.md). Documentation checks do not prove business behavior.\n')
      if (selected.has('notes')) write(root, 'AGENTS.md', readFileSync(join(root, 'AGENTS.md'), 'utf8') + '\nFor non-trivial changes follow [Notes](.agents/notes/README.md).\n')
      write(root, 'README.md', originalReadme + '\n<a id="start"></a>\n\n## Documentation\n\nUse [documentation rules](docs/AGENTS.md) and run `pnpm run test:docs`.\n')
      write(root, 'README.zh.md', originalChinese + '\n<a id="start"></a>\n\n## 文档\n\n遵循[文档规则](docs/AGENTS.md)，运行 `pnpm run test:docs`。\n')
      // Apply the checklist's optional-route edits, never weaken the link checker.
      for (const path of globSync(['docs/**/*.md', 'scripts/**/*.md', '.agents/skills/**/*.md'], { cwd: root })) {
        const absolute = join(root, path)
        assert.ok(!readFileSync(absolute, 'utf8').includes('migration/upstream'), `${path} still depends on source snapshots`)
        let text = readFileSync(absolute, 'utf8').replaceAll('pnpm run lint', 'pnpm run docs:lint').replaceAll('pnpm run test:tools', 'pnpm run docs:test:tools')
        if (!selected.has('notes')) {
          text = text.replace(/^.*\*\*When Notes is selected, every non-trivial change includes.*\n/gm, '')
          text = text.replace(/Read \[the Agent Note rules\][^\n]+/g, 'Use the host decision owner when a decision needs a durable record.')
        }
        text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (whole, label: string, url: string) => {
          if (url.startsWith('#') || url.includes('://')) return whole
          const target = resolve(dirname(absolute), url.split('#')[0])
          if (existsSync(target)) return whole
          // Only documented optional navigation can be removed; any other broken link remains an error.
          const absentNotes = !selected.has('notes') && ['/.agents/notes/', '/scripts/notes/', '/.agents/skills/dsh-archive-agent-notes/'].some(part => target.includes(part))
          const absentMethods = !selected.has('development-methods') && ['dsh-pre-push-checks', 'dsh-code-review', 'dsh-find-simplifications'].some(skill => target.includes(`/.agents/skills/${skill}/`))
          const modulePage = /\/docs\/(subsystems|guide|cookbook|postmortem)\//.exec(target)?.[1]
          const absentPage = modulePage ? !selected.has(modulePage) : !selected.has('base-docs') && /\/docs\/(architecture|development|testing)\.md$/.test(target)
          const seedOnly = target.startsWith(join(root, 'migration') + '/') && !target.startsWith(join(root, 'migration/upstream') + '/')
          if (absentNotes || absentMethods || absentPage || seedOnly || target === join(root, 'scripts/README.md')) return label
          return whole
        })
        writeFileSync(absolute, text)
      }
      // The fixture's documented commands fill each selected content responsibility.
      if (selected.has('base-docs')) {
        pair(root, 'docs/architecture.md', '# Architecture\n\nThe CLI reads stdin JSON, calls summarize, and writes JSON. Invalid input exits 2. [Source](../report.py) owns the behavior.\n', '# 架构\n\nCLI 读取 stdin JSON，调用 summarize 并输出 JSON；非法输入返回 2。[源码](../report.py)维护行为。\n')
        pair(root, 'docs/development.md', '# Development\n\nUse Python 3 and run `python3 -m unittest -v` from the root. The command checks business behavior. Documentation tools require the separately declared Node environment.\n', '# 开发\n\n使用 Python 3，从根目录运行 `python3 -m unittest -v` 检查业务行为。文档工具需要单独声明的 Node 环境。\n')
        pair(root, 'docs/testing.md', '# Testing\n\n[Test cases](../test_report.py) cover counts, sums, empty input and rejected booleans/non-lists. Run `python3 -m unittest -v`; an assertion failure exits nonzero. Documentation checks are separate.\n', '# 测试\n\n[测试用例](../test_report.py)覆盖计数、求和、空输入及拒绝布尔值和非列表。运行 `python3 -m unittest -v`，断言失败返回非零。文档检查单独执行。\n')
      }
      if (selected.has('subsystems')) pair(root, 'docs/subsystems/report.md', '# Report subsystem\n\n[summarize](../../report.py) accepts a list of integers, rejects booleans and other inputs with ValueError, and returns count and total. It does not mutate its input. The CLI translates invalid input to exit 2.\n', '# 报表子系统\n\n[summarize](../../report.py)接受整数列表，以 ValueError 拒绝布尔值及其他非法输入，返回数量与总和，不修改输入。CLI 将非法输入转为退出码 2。\n')
      if (selected.has('guide')) pair(root, 'docs/guide/report.md', '# Generate a report\n\nFrom the root with Python 3 installed, run:\n\n```sh\nprintf \'[2, -1, 3]\\n\' | python3 report.py\n```\n\nExpect count 3 and total 4. Invalid input exits 2 without a JSON result; correct the input and retry.\n', '# 生成报表\n\n安装 Python 3 后从根目录运行：\n\n```sh\nprintf \'[2, -1, 3]\\n\' | python3 report.py\n```\n\n预期数量为 3、总和为 4。非法输入返回 2 且不产生 JSON 结果；修正输入后重试。\n')
      if (selected.has('cookbook')) pair(root, 'docs/cookbook/check-input.md', '# Check input rejection\n\nUse Python 3 from the root. Run the CLI with `[true]` as stdin; expect exit 2 and the integer-list diagnostic. Retry with `[]`; expect count 0 and total 0. Neither operation writes files.\n', '# 检查输入拒绝\n\n使用 Python 3，从根目录运行 CLI，以 `[true]` 为 stdin，预期返回 2 和整数列表诊断。改用 `[]` 重试，预期数量与总和均为 0。两次操作都不写文件。\n')
      if (selected.has('postmortem')) pair(root, 'docs/postmortem/boolean-exercise.md', '# Boolean validation exercise\n\n## Executive summary\n\nExercise, not a real incident: accepting Python bool as int makes true count as one. Empty and ordinary integer cases miss the defect; the boolean regression test rejects it.\n\n## Timeline and cause\n\nReplace exact type comparison with isinstance in the isolated source, run business tests, observe rejection-test failure, restore the source and rerun. [Source](../../report.py) and [test](../../test_report.py) provide the evidence.\n\n## Guardrail\n\nThe boolean case fails under the injected defect and passes after restoration. This exercise establishes the specific regression, not all input validation behavior.\n', '# 布尔值校验演练\n\n## 执行摘要\n\n这是演练而非真实事故：把 Python bool 当作 int 接受会将 true 计为一。空输入与普通整数用例漏检；布尔值回归测试拒绝该情况。\n\n## 时间线与原因\n\n在隔离源码中将精确类型比较替换为 isinstance，运行业务测试，观察拒绝用例失败，恢复源码并重跑。[源码](../../report.py)与[测试](../../test_report.py)提供依据。\n\n## 防护\n\n布尔值用例在注入缺陷时失败，恢复后通过。本演练证明特定回归，不代表全部输入校验行为。\n')
      run(root, 'clean locked dependency installation', ['pnpm', 'install', '--frozen-lockfile'], 0)
      confirm(root)
      run(root, 'stage initial host', ['git', 'add', '.'])
      run(root, 'commit recoverable confirmation', ['git', 'commit', '-m', 'adopt selected documentation modules'])
      check(root, `${name} aggregate`)
      assert.ok(!existsSync(join(root, 'migration/upstream')))
      assert.ok(readFileSync(join(root, 'AGENTS.md'), 'utf8').startsWith(originalAgents))
      assert.ok(readFileSync(join(root, 'README.md'), 'utf8').startsWith(originalReadme))
      assert.ok(readFileSync(join(root, 'README.zh.md'), 'utf8').startsWith(originalChinese))
      if (adoptionPath === 'existing') run(root, 'preserved existing RFC and business source', ['git', 'diff', '--exit-code', 'HEAD^', '--', 'docs/rfc/integer-input.md', 'docs/rfc/integer-input.zh.md', 'report.py', 'test_report.py', 'LICENSE'])
      if (adoptionPath === 'existing') assert.ok(readFileSync(join(root, 'NOTICE'), 'utf8').startsWith('Existing project attribution.\n'))
      assert.equal(scripts.test, hostPackage.scripts.test)
      assert.equal(scripts.lint, hostPackage.scripts.lint)
      run(root, 'preserved host test command', ['pnpm', 'test'], 0, 'OK')
      run(root, 'preserved host lint command', ['pnpm', 'run', 'lint'])
      run(root, 'host tool type check', ['pnpm', 'run', 'docs:lint'])
      assert.ok(!scripts['verify-migration'])
      if (!selected.has('notes')) {
        assert.ok(!existsSync(join(root, '.agents/notes')))
        assert.ok(!scripts['verify-archived-agent-notes'])
      }
      // Exercise the public maintenance commands against committed, recoverable content.
      const previous = readFileSync(join(root, 'README.md'), 'utf8')
      const previousZh = readFileSync(join(root, 'README.zh.md'), 'utf8')
      const previousRecord = readFileSync(join(root, 'README.i18n.yaml'), 'utf8')
      write(root, 'README.md', previous.replace('Summarize integer lists.', 'Summarize integer lists without modifying input.'))
      run(root, 'one-sided document update rejected', ['pnpm', 'run', 'verify-translation-pairing', 'README.md'], 1)
      run(root, 'brief recovers previous confirmed content', ['pnpm', 'run', 'gen-translation-brief', 'README.md'], 0, 'Summarize integer lists.')
      write(root, 'README.zh.md', previousZh.replace('汇总整数列表，', '汇总整数列表且不修改输入，'))
      run(root, 'confirm maintained bilingual document', ['pnpm', 'run', 'verify-translation-pairing', '--write', 'README.md'])
      check(root, 'maintained document aggregate')
      const oldEnglish = previousRecord.match(/^README\.md: ([a-f0-9]+)$/m)![1]
      const oldChinese = previousRecord.match(/^README\.zh\.md: ([a-f0-9]+)$/m)![1]
      write(root, 'README.md', run(root, 'recover old English blob', ['git', 'cat-file', 'blob', oldEnglish]))
      write(root, 'README.zh.md', run(root, 'recover old Chinese blob', ['git', 'cat-file', 'blob', oldChinese]))
      assert.equal(readFileSync(join(root, 'README.md'), 'utf8'), previous)
      assert.equal(readFileSync(join(root, 'README.zh.md'), 'utf8'), previousZh)
      run(root, 'confirm restored bilingual document', ['pnpm', 'run', 'verify-translation-pairing', '--write', 'README.md'])
      assert.equal(readFileSync(join(root, 'README.i18n.yaml'), 'utf8'), previousRecord)
      if (selected.has('notes')) {
        const proposed = '.agents/notes/proposed/process/2026-09-16-local-checks'
        const implemented = proposed.replace('/proposed/', '/implemented/')
        const archived = proposed.replace('/proposed/', '/archived/')
        pair(root, proposed + '.md', '# Agent Note: Local checks\n\nStatus: proposed\n\n## Problem\n\nThe fixture needs reproducible checks.\n\n## Proposal\n\nRun local business tests.\n\n## Alternatives considered\n\nExternal service: unavailable in the isolated fixture.\n\n## Acceptance criteria\n\nThe Python tests pass.\n\n## Risks\n\nThis is an exercise, not product history.\n', '# Agent Note: 本地检查\n\nStatus: proposed\n\n## 问题\n\n样例需要可重复的检查。\n\n## 提案\n\n运行本地业务测试。\n\n## 曾考虑的替代方案\n\n外部服务：隔离样例不可用。\n\n## 验收标准\n\nPython 测试通过。\n\n## 风险\n\n这是演练，不是产品历史。\n')
        for (const suffix of ['.md', '.zh.md']) {
          const body = readFileSync(join(root, proposed + suffix), 'utf8')
          write(root, proposed + suffix, body.replace(/([^\n]+\n\n)(Status: proposed\n\n)/, '$2$1'))
        }
        run(root, 'confirm proposed note', ['pnpm', 'run', 'verify-translation-pairing', '--write', proposed + '.md'])
        check(root, 'proposed note aggregate')
        mkdirSync(dirname(join(root, implemented)), { recursive: true })
        for (const suffix of ['.md', '.zh.md', '.i18n.yaml']) renameSync(join(root, proposed + suffix), join(root, implemented + suffix))
        for (const suffix of ['.md', '.zh.md']) {
          write(root, implemented + suffix, readFileSync(join(root, implemented + suffix), 'utf8')
            .replace('Status: proposed', 'Status: implemented').replace('## Proposal', '## Decision').replace('## Acceptance criteria', '## Consequences').replace('## Risks', '## Testing')
            .replace('## 提案', '## 决定').replace('## 验收标准', '## 后果').replace('## 风险', '## 测试')
            .replace('This is an exercise, not product history.', 'The isolated Python tests pass; no remote service is covered.').replace('这是演练，不是产品历史。', '隔离 Python 测试通过，未覆盖远端服务。'))
        }
        run(root, 'confirm implemented note', ['pnpm', 'run', 'verify-translation-pairing', '--write', implemented + '.md'])
        check(root, 'implemented note aggregate')
        run(root, 'stage implemented note', ['git', 'add', '.'])
        run(root, 'commit implemented note', ['git', 'commit', '-m', 'record isolated local test decision'])
        mkdirSync(dirname(join(root, archived)), { recursive: true })
        for (const suffix of ['.md', '.zh.md', '.i18n.yaml']) renameSync(join(root, implemented + suffix), join(root, archived + suffix))
        for (const suffix of ['.md', '.zh.md']) write(root, archived + suffix, readFileSync(join(root, archived + suffix), 'utf8').replace('Status: implemented\n', 'Status: implemented\nArchived: 2026-09-16\n'))
        const basename = archived.split('/').at(-1)!
        write(root, archived + '.i18n.yaml', ['.md', '.zh.md'].map(suffix => {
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
        write(root, archived + '.md', frozen)
        run(root, 'restored frozen archive accepted', ['pnpm', 'run', 'verify-archived-agent-notes'])
      }
      for (const folder of ['docs', ...[...selected].filter(x => ['guide', 'subsystems', 'cookbook', 'postmortem'].includes(x)).map(x => `docs/${x}`)]) {
        const file = `${folder}/negative.md`
        write(root, file, '# Negative\n\n[Broken](missing-adoption-target.md)\n')
        check(root, `${folder} broken link`, 1, 'missing-adoption-target.md')
        rmSync(join(root, file))
        write(root, file, '# Negative\n\nA paragraph\nsplit across lines.\n')
        check(root, `${folder} hard wrap`, 1, 'hard-wrapped')
        rmSync(join(root, file))
        write(root, file, '# Negative\n\nNo counterpart.\n')
        check(root, `${folder} missing counterpart`, 1, 'negative')
        rmSync(join(root, file))
      }
      run(root, 'guide real entry', ['python3', 'report.py'], 0, '"total": 4', '[2,-1,3]')
      run(root, 'cookbook rejection', ['python3', 'report.py'], 2, 'integers', '[true]')
      run(root, 'cookbook recovery', ['python3', 'report.py'], 0, '"count": 0', '[]')
      const original = readFileSync(join(root, 'report.py'), 'utf8')
      write(root, 'report.py', original.replace('type(value) is not int', 'not isinstance(value, int)'))
      run(root, 'postmortem regression and review defect', ['pnpm', 'test'], 1, 'ValueError not raised')
      check(root, 'documentation success does not prove business correctness')
      write(root, 'report.py', original)
      run(root, 'business restored', ['pnpm', 'test'], 0, 'OK')
      // A bypass must make the *acceptance assertion* fail, not silently turn the fixture green.
      const checker = 'scripts/markdown/verify-md-links.ts'
      const checkerSource = readFileSync(join(root, checker), 'utf8')
      write(root, 'docs/bypass.md', '# Bypass\n\n[Broken](missing-control.md)\n')
      write(root, checker, 'process.exit(0)\n')
      assert.throws(() => run(root, 'disabled checker negative control', [process.execPath, '--import', 'tsx', checker], 1, 'missing-control'), /disabled checker negative control/)
      results.at(-1)!.negativeControlCaught = true
      write(root, checker, checkerSource)
      rmSync(join(root, 'docs/bypass.md'))
      const pairingChecker = 'scripts/i18n/verify-translation-pairing.ts'
      const pairingSource = readFileSync(join(root, pairingChecker), 'utf8')
      write(root, 'docs/missing-pair.md', '# Missing pair\n\nNo counterpart.\n')
      write(root, pairingChecker, 'process.exit(0)\n')
      assert.throws(() => run(root, 'disabled pairing negative control', [process.execPath, '--import', 'tsx', pairingChecker], 1), /disabled pairing negative control/)
      results.at(-1)!.negativeControlCaught = true
      write(root, pairingChecker, pairingSource)
      rmSync(join(root, 'docs/missing-pair.md'))
      check(root, `${name} restored aggregate`)
      run(root, 'clean host after exercises', ['git', 'diff', '--exit-code'])
    }
  }
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, '.artifacts/adoption-acceptance.json'), JSON.stringify({ complete, node: process.version, manifestHash: createHash('sha256').update(readFileSync(join(seed, 'migration/files.json'))).digest('hex'), temporary, results }, null, 2) + '\n')
  if (complete) rmSync(temporary, { recursive: true, force: true })
  else console.error(`Adoption fixture retained: ${temporary}`)
}
