import { CONFIG_PATH, requireConfiguration } from '../../../workspace/src/config.ts'
/** The host's shared scan configuration for Markdown links and paragraphs. */
import { repoPathMatches, uniqueRepoFiles, type RepoFile } from '../../../workspace/src/files.ts'

export function parseMarkdownScope(value: unknown) {
  const path = `${CONFIG_PATH}: docs`
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${path} must be an object with include and ignore`)
  const manifest = value as { include?: unknown; ignore?: unknown }
  for (const field of ['include', 'ignore'] as const) {
    const patterns = manifest[field]
    if (!Array.isArray(patterns) || patterns.some(pattern => typeof pattern !== 'string' || !pattern)) {
      throw new TypeError(`${path}: ${field} must be an array of nonempty glob strings`)
    }
  }
  const include = manifest.include as string[]
  const ignore = manifest.ignore as string[]
  if (include.length === 0) throw new TypeError(`${path}: include must select Markdown files`)
  // Validate even patterns that match no current file, so malformed exclusions fail loudly.
  for (const pattern of [...include, ...ignore]) repoPathMatches('', pattern)
  return { include, ignore }
}

/** Discover active Markdown; ignored files can still be checked as link targets. */
export function markdownFiles(root: string): RepoFile[] {
  const { include, ignore } = parseMarkdownScope(requireConfiguration(root).docs)
  return uniqueRepoFiles(root, include, path => ignore.some(pattern => repoPathMatches(path, pattern)))
}
