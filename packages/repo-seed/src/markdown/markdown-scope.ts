/** The host's shared scan configuration for Markdown links and paragraphs. */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { repoPathMatches, uniqueRepoFiles, type RepoFile } from '../foundation/repository/files.ts'

/** Discover active Markdown; ignored files can still be checked as link targets. */
export function markdownFiles(root: string): RepoFile[] {
  const path = '.agents/config/docs/markdown-scope.manifest.json'
  const manifest = JSON.parse(readFileSync(resolve(root, path), 'utf8')) as {
    include?: unknown
    ignore?: unknown
  }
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
  return uniqueRepoFiles(root, include, path => ignore.some(pattern => repoPathMatches(path, pattern)))
}
