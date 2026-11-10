import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { readMaterials } from '../../src/resources.ts'

export function packCli(): string {
  const directory = mkdtempSync(join(tmpdir(), 'bv-tarball-'))
  execFileSync('pnpm', ['pack', '--pack-destination', directory], { cwd: resolve(import.meta.dirname, '../..'), stdio: 'pipe' })
  const files = readdirSync(directory).filter(file => file.endsWith('.tgz'))
  if (files.length !== 1) throw new Error(`expected one CLI tarball in ${directory}`)
  return join(directory, files[0]!)
}

/** Materialize host-path resources only inside acceptance fixtures. */
export function materialFixture(): string {
  const directory = mkdtempSync(join(tmpdir(), 'bv-material-fixture-'))
  for (const [path, bytes] of readMaterials()) {
    mkdirSync(dirname(join(directory, path)), { recursive: true })
    writeFileSync(join(directory, path), bytes)
  }
  for (const name of ['LICENSE', 'NOTICE']) writeFileSync(join(directory, name), readFileSync(resolve(import.meta.dirname, '../..', name)))
  return directory
}

/** Narrow old cases exercise the installed functions; aggregate cases use the real repo-seed CLI. */
export function installedCommand(name: string): string {
  const calls: Record<string, [string, string]> = {
    'verify-md-links': ['markdown/verify-md-links', 'checkLinks(root)'],
    'verify-md-wrap': ['markdown/verify-md-wrap', 'checkWrap(root)'],
    'verify-doc-budgets': ['markdown/verify-doc-budgets', "checkBudgets(root, args.includes('--list'))"],
    'verify-skill-invocation-metadata': ['skills/verify-skill-invocation-metadata', 'checkSkillMetadata(root)'],
    'verify-agent-note-classification': ['notes/verify-agent-note-classification', 'checkNoteTree(root)'],
    'verify-agent-note-format': ['notes/verify-agent-note-format', 'checkNoteFormat(root)'],
    'verify-archived-agent-notes': ['notes/verify-archived-agent-notes', "checkArchive(root, args.includes('--write'), process.env.DSH_ARCHIVE_BASE_REF)"],
    'verify-translation-pairing': ['i18n/verify-translation-pairing', 'checkPairing(root, args)'],
    'gen-translation-brief': ['i18n/gen-translation-brief', 'translationBrief(root, args)'],
    'verify-translation-prompt': ['i18n/verify-translation-prompt', "checkTranslationPrompt(root, args.includes('--snapshot'))"],
  }
  if (name === 'resolve-translation-pairing-conflicts') return 'repo-seed i18n merge --resolve'
  const [module, call] = calls[name]!
  const fn = call.slice(0, call.indexOf('('))
  const script = `import {${fn}} from './node_modules/@belveth/repo-seed/src/${module}.ts'; const root=process.cwd(), args=process.argv.slice(1); try { const r=${call}; for(const m of r.output??[]) console.log(m); for(const d of r.diagnostics??[]) console.error(d.file+':'+d.line+' '+d.source+'/'+d.code+': '+d.message); for(const f of r.failures) console.error(f.message); process.exitCode=r.status==='failed'?2:r.status==='findings'?1:0; } catch(e) {console.error(e.message); process.exitCode=2;}`
  return `node --import ${import.meta.resolve('tsx')} --input-type=module -e '${script.replaceAll("'", "'\\''")}' --`
}
