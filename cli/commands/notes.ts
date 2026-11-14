/** Compose new-record i18n validation before the Notes archive writes any seals. */
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import type { ModuleDefinition } from '../../foundation/src/module.ts'
import { notesModule as notes } from '../../modules/notes/module.ts'
import { checkResult, type Result } from '../../foundation/src/result.ts'
import { validatePairContent } from '../../foundation/src/i18n/pair-content.ts'
import { translationPairPaths } from '../../foundation/src/i18n/translation-pairing-record.ts'
import { parseTranslationPairingManifest, translationPairSourcePredicate } from '../../foundation/src/i18n/translation-pairing.ts'
import { validateArchiveDocuments } from '../../modules/notes/src/archived-agent-notes.ts'
import { noteRecordFiles } from '../../modules/notes/src/record-files.ts'
import { checkArchive, readArchiveArtifacts, readArchiveBaseline } from '../../modules/notes/src/verify-archived-agent-notes.ts'

export function sealNotes(root: string, base: string, config: { checks: string[]; i18n?: unknown }): Result {
  if (!config.checks.includes('i18n')) return checkArchive(root, true, base)
  const isTranslationPairSource = translationPairSourcePredicate(parseTranslationPairingManifest(config.i18n))
  const { artifacts, errors } = readArchiveArtifacts(root)
  const baseline = readArchiveBaseline(root, base)
  const groups = noteRecordFiles(artifacts.keys())
  errors.push(...groups.errors)
  const logicalPrefix = '.agents/notes/implemented/'
  const archivePrefix = '.agents/notes/archived/'
  const repositoryFileExists = (path: string): boolean => {
    if (path.startsWith(logicalPrefix) && artifacts.has(path.slice(logicalPrefix.length))) return true
    const file = resolve(root, path)
    return existsSync(file) && statSync(file).isFile()
  }
  const checked: string[] = []
  for (const [source, files] of groups.records) {
    // Sealed history is verified by immutable hashes, independently of active i18n policy.
    if (files.every(file => file in baseline.files)) continue
    const logicalSource = `${logicalPrefix}${source}`
    if (!isTranslationPairSource(logicalSource)) continue
    const paths = translationPairPaths(source)
    checked.push(...Object.values(paths).map(path => `${archivePrefix}${path}`))
    const missing = Object.values(paths).filter(path => !artifacts.has(path))
    if (missing.length) {
      errors.push(`${archivePrefix}${source}: incomplete pair; missing ${missing.join(', ')}`)
      continue
    }
    const contents = { source: artifacts.get(paths.source)!, zh: artifacts.get(paths.zh)!, meta: artifacts.get(paths.meta)! }
    errors.push(...validateArchiveDocuments(new Map([[paths.source, contents.source], [paths.zh, contents.zh]])))
    const validation = validatePairContent(logicalSource, contents, { repoRoot: root, isTranslationPairSource, repositoryFileExists })
    errors.push(...validation.diagnostics.map(diagnostic => `${diagnostic.file.replace(logicalPrefix, archivePrefix)}: ${diagnostic.code}: ${diagnostic.message}`))
  }
  if (errors.length) return checkResult('note-archive-preparation', checked, errors)
  return checkArchive(root, true, base)
}

export const notesModule: ModuleDefinition = {
  ...notes,
  commands(program, context) {
    program.command('notes').command('seal').requiredOption('--base <commit>', 'Trusted pre-change archive baseline')
      .action((options, command) => {
        const root = context.rootOf(command, true);
        context.output(sealNotes(root, options.base, context.config(root)));
      });
  },
};
