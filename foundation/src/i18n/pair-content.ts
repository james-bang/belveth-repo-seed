/** Validate one complete pair from caller-supplied bytes and logical document paths. */
import { basename } from 'node:path'
import { parseMarkdown } from '../../../modules/formats/src/markdown.ts'
import { gitBlobHash } from '../../../modules/workspace/src/git.ts'
import type { Diagnostic } from '../../../modules/result.ts'
import { parseTranslationPairingRecord, translationPairPaths } from '../../../modules/formats/src/translation-pairing-record.ts'
import { languageSwitcherTargets, partitionGeneratedRegions, translationStructureDiff, translationStructureSignature } from './translation-pairing.ts'
import { hasLanguageSwitcher, normalizeTranslationMarkdownLinks, translationLinkLocaleViolations, type TranslationLinkContext } from './translation-links.ts'

export function validatePairContent(
  source: string,
  contents: { source: Buffer; zh: Buffer; meta: Buffer },
  context: Omit<TranslationLinkContext, 'sourcePath'>,
): { diagnostics: Diagnostic[]; state?: 'out-of-sync' | 'ok' } {
  const paths = translationPairPaths(source)
  const { zh, meta } = paths
  const { source: sourceContent, zh: zhContent, meta: metaContent } = contents
  const { repoRoot: root, isTranslationPairSource, repositoryFileExists } = context
  const diagnostics: Diagnostic[] = []
  let state: 'out-of-sync' | 'ok' | undefined
  const finish = () => ({ diagnostics, state })
  const report = (file: string, code: string, message: string, line = 1): void => {
    diagnostics.push({ file, line, column: 1, source: 'translation-pairing', code, severity: 'error', message })
  }
  const record = parseTranslationPairingRecord(metaContent.toString('utf8'), paths)
  if (record === undefined) {
    report(meta, 'invalid-record', `malformed consistency record (expected exactly \`${basename(source)}: <40-hex>\` and \`${basename(zh)}: <40-hex>\`)`)
    return finish()
  }

  let consistent = true
  for (const [file, content] of [[source, sourceContent], [zh, zhContent]] as const) {
    const current = gitBlobHash(content)
    const recorded = file === source ? record.sourceHash : record.zhHash
    if (recorded !== current) {
      report(file, 'out-of-sync', `out of sync — content no longer matches the pair's last confirmed-consistent state in ${meta} (bring the other side along, then run repo-seed i18n confirm ${source})`)
      consistent = false
    }
  }
  if (!consistent) {
    state = 'out-of-sync'
    return finish()
  }

  const sourceText = sourceContent.toString('utf8')
  const zhText = zhContent.toString('utf8')
  const sourceSwitcherTargets = languageSwitcherTargets(source)
  const zhSwitcherTargets = languageSwitcherTargets(zh)
  for (const violation of [
    ...translationLinkLocaleViolations(sourceText, {
      repoRoot: root,
      sourcePath: source,
      isTranslationPairSource,
      repositoryFileExists,
    }, zhSwitcherTargets),
    ...translationLinkLocaleViolations(zhText, {
      repoRoot: root,
      sourcePath: zh,
      isTranslationPairSource,
      repositoryFileExists,
    }, sourceSwitcherTargets),
  ]) {
    report(violation.sourcePath, 'wrong-locale', `link target ${JSON.stringify(violation.url)} uses the wrong locale; expected ${JSON.stringify(violation.expectedUrl)}`, violation.line)
    state = 'out-of-sync'
  }

  // Generated regions must remain byte-identical after paired document paths
  // are normalized to one semantic target. The structural signature below
  // compares their contents again as part of the whole document; this named
  // check rejects any prose, ordering, code, marker, or non-locale URL drift.
  let sourceRegions: { regions: string[]; stripped: string }
  let zhRegions: { regions: string[]; stripped: string }
  try {
    sourceRegions = partitionGeneratedRegions(sourceText)
    zhRegions = partitionGeneratedRegions(zhText)
  } catch (error) {
    report(source, 'invalid-generated-region', `${source} ↔ ${zh}: ${error instanceof Error ? error.message : String(error)}`)
    state = 'out-of-sync'
    return finish()
  }
  const normalizedSourceRegions = sourceRegions.regions.map(region => normalizeTranslationMarkdownLinks(region, {
    repoRoot: root,
    sourcePath: source,
    isTranslationPairSource,
    repositoryFileExists,
  }))
  const normalizedZhRegions = zhRegions.regions.map(region => normalizeTranslationMarkdownLinks(region, {
    repoRoot: root,
    sourcePath: zh,
    isTranslationPairSource,
    repositoryFileExists,
  }))
  if (normalizedSourceRegions.length !== normalizedZhRegions.length
    || normalizedSourceRegions.some((region, index) => region !== normalizedZhRegions[index])) {
    report(source, 'generated-region-mismatch', `${source} ↔ ${zh}: generated regions differ beyond paired-document locale paths — regenerate both sides`)
    state = 'out-of-sync'
  }

  const sourceTree = parseMarkdown(sourceText)
  const zhTree = parseMarkdown(zhText)
  if (!hasLanguageSwitcher(zhTree, zhText, sourceSwitcherTargets)) {
    report(zh, 'missing-switcher', `missing language switcher — no link to ${basename(source)}`)
  }
  if (!hasLanguageSwitcher(sourceTree, sourceText, zhSwitcherTargets)) {
    report(source, 'missing-switcher', `missing language switcher — no link back to ${basename(zh)}`)
  }
  for (const divergence of translationStructureDiff(
    translationStructureSignature(sourceTree, zhSwitcherTargets, {
      repoRoot: root,
      sourcePath: source,
      isTranslationPairSource,
      repositoryFileExists,
      markdown: sourceText,
    }),
    translationStructureSignature(zhTree, sourceSwitcherTargets, {
      repoRoot: root,
      sourcePath: zh,
      isTranslationPairSource,
      repositoryFileExists,
      markdown: zhText,
    }),
  )) {
    report(source, 'structure-mismatch', `${source} ↔ ${zh}: ${divergence}`)
  }
  state ??= 'ok'
  return finish()
}
