/** Validate the published manual adoption recipe on independent Python hosts; this is not an installer. */
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const seed = resolve(import.meta.dirname, '../..')
const temporary = mkdtempSync(join(tmpdir(), 'seed-adoption-'))
const results: { label: string; command: string[]; cwd: string; expected: number; status: number | null; output: string; negativeControlCaught?: boolean }[] = []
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
  results.push({ label, command, cwd: root, expected, status: result.status, output })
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
  ] as const) {
    const root = join(temporary, name)
    mkdirSync(root)
    cpSync(join(seed, 'migration/scripts/fixtures/python-host'), root, { recursive: true })
    const hostPackage = { name: 'python-report-host', private: true, scripts: { test: 'python3 -m unittest -v', lint: 'python3 -m py_compile report.py' } }
    write(root, 'package.json', JSON.stringify(hostPackage, null, 2) + '\n')
    run(root, 'host baseline business tests', ['python3', '-m', 'unittest', '-v'], 0, 'OK')
    const selected = new Set<string>(modules)
    for (const module of selected) for (const dependency of plan.modules[module].requires) selected.add(dependency)
    const files = [...plan.foundation.files, ...[...selected].flatMap(module => plan.modules[module].files)]
    for (const path of new Set(files)) cpSync(join(seed, path), join(root, path), { recursive: true })
    // Preserve the immutable reference corpus so all selected methods keep their evidence links.
    cpSync(join(seed, 'migration/upstream'), join(root, 'migration/upstream'), { recursive: true })
    for (const path of ['pnpm-lock.yaml', 'pnpm-workspace.yaml', 'tsconfig.json', 'vitest.config.ts']) cpSync(join(seed, path), join(root, path))
    const checks = [...plan.foundation.checks, ...[...selected].flatMap(module => plan.modules[module].checks ?? [])]
    const scripts: Record<string, string> = { ...hostPackage.scripts, 'docs:lint': 'tsc --noEmit', 'docs:test:tools': 'vitest run' }
    for (const command of [...checks, 'gen-translation-brief', 'resolve-translation-pairing-conflicts']) scripts[command] = seedPackage.scripts[command]
    scripts['test:docs'] = checks.map(command => `pnpm run ${command}`).join(' && ')
    write(root, 'package.json', JSON.stringify({ ...seedPackage, ...hostPackage, scripts }, null, 2) + '\n')
    write(root, '.gitignore', 'node_modules/\n__pycache__/\n.artifacts/\n')
    write(root, 'AGENTS.md', '# Host rules\n\nUse [documentation rules](docs/AGENTS.md). Run python3 -m unittest -v for business behavior; documentation checks do not prove it.\n')
    if (selected.has('notes')) write(root, 'AGENTS.md', readFileSync(join(root, 'AGENTS.md'), 'utf8') + '\nFor non-trivial changes follow [Notes](.agents/notes/README.md).\n')
    pair(root, 'README.md', '# Python report\n\n<a id="start"></a>\n\n## Start\n\nSummarize integer lists. Run `python3 -m unittest -v` for business tests.\n', '# Python 报表\n\n<a id="start"></a>\n\n## 开始\n\n汇总整数列表，运行 `python3 -m unittest -v` 验证业务。\n')
    // Apply the checklist's optional-route edits, never weaken the link checker.
    for (const path of globSync(['docs/**/*.md', 'scripts/**/*.md', '.agents/skills/**/*.md'], { cwd: root })) {
      const absolute = join(root, path)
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
    run(root, 'initialize independent host', ['git', 'init', '--object-format=sha1', '-b', 'main'])
    run(root, 'fixture identity', ['git', 'config', 'user.name', 'Seed acceptance'])
    run(root, 'fixture email', ['git', 'config', 'user.email', 'seed@example.invalid'])
    run(root, 'clean locked dependency installation', ['pnpm', 'install', '--frozen-lockfile'], 0)
    confirm(root)
    run(root, 'stage initial host', ['git', 'add', '.'])
    run(root, 'commit recoverable confirmation', ['git', 'commit', '-m', 'adopt selected documentation modules'])
    check(root, `${name} aggregate`)
    const reference = 'migration/upstream/.agents/notes/implemented/process/2026-07-04-doc-tiers-and-budgets.md.txt'
    const referenceBytes = readFileSync(join(root, reference), 'utf8')
    rmSync(join(root, reference))
    check(root, 'required source reference cannot be omitted', 1, 'doc-tiers-and-budgets')
    write(root, reference, referenceBytes)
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
  complete = true
} finally {
  mkdirSync(join(seed, '.artifacts'), { recursive: true })
  writeFileSync(join(seed, '.artifacts/adoption-acceptance.json'), JSON.stringify({ complete, node: process.version, manifestHash: createHash('sha256').update(readFileSync(join(seed, 'migration/files.json'))).digest('hex'), temporary, results }, null, 2) + '\n')
  if (complete) rmSync(temporary, { recursive: true, force: true })
  else console.error(`Adoption fixture retained: ${temporary}`)
}
