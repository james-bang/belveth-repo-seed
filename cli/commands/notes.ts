/** Adapt selected archive candidates to i18n's active paths. */
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import type { HostConfig } from '../../modules/module.ts'
import { validatePairContent } from '../../modules/i18n/src/pair-content.ts'
import { translationPairPaths } from '../../modules/formats/src/translation-pairing-record.ts'
import { parseTranslationPairingManifest, translationPairSourcePredicate } from '../../modules/i18n/src/translation-pairing.ts'
import type { BeforeSeal } from '../../modules/notes/src/verify-archived-agent-notes.ts'

export function prepareNotesI18n(config: HostConfig): BeforeSeal | undefined {
  if (!config.checks.includes('i18n')) return undefined
  const isTranslationPairSource = translationPairSourcePredicate(parseTranslationPairingManifest(config.i18n))
  const logicalPrefix = '.agents/notes/implemented/'
  const archivePrefix = '.agents/notes/archived/'

  return function* ({ root, artifacts, baseline, sources }) {
    const repositoryFileExists = (path: string): boolean => {
      if (path.startsWith(logicalPrefix) && artifacts.has(path.slice(logicalPrefix.length))) return true
      const file = resolve(root, path)
      return existsSync(file) && statSync(file).isFile()
    }

    for (const primary of sources) {
      if (Object.hasOwn(baseline.files, primary)) continue
      const logicalSource = `${logicalPrefix}${primary}`
      if (!isTranslationPairSource(logicalSource)) continue

      const paths = translationPairPaths(primary)
      const files = Object.values(paths).map(path => `${archivePrefix}${path}`)
      const source = artifacts.get(paths.source)
      const zh = artifacts.get(paths.zh)
      const meta = artifacts.get(paths.meta)
      if (source === undefined || zh === undefined || meta === undefined) {
        const missing = Object.values(paths).filter(path => !artifacts.has(path))
        yield { files, errors: [`${archivePrefix}${primary}: incomplete pair; missing ${missing.join(', ')}`] }
        continue
      }

      const validation = validatePairContent(logicalSource, { source, zh, meta }, { repoRoot: root, isTranslationPairSource, repositoryFileExists })
      yield {
        files,
        documents: new Map([[paths.source, source], [paths.zh, zh]]),
        errors: validation.diagnostics.map(diagnostic => `${diagnostic.file.replace(logicalPrefix, archivePrefix)}: ${diagnostic.code}: ${diagnostic.message}`),
      }
    }
  }
}
