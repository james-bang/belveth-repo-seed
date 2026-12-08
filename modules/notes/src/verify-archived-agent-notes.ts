import { checkResult, type Result } from '../../../foundation/src/result.ts'
/** Verify and append-seal the frozen Agent Note archive. */

import { runGit } from '../../../foundation/src/workspace/git.ts'
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { AGENT_NOTE_CLASSES } from './agent-note-tree.ts'
import {
  extendArchiveManifest,
  parseArchiveManifest,
  renderArchiveManifest,
  validateArchiveArtifacts,
  validateArchiveManifestExtension,
  type ArchiveManifest,
} from './archived-agent-notes.ts'

/** Read regular archived artifacts without interpreting attachment formats. */
export function readArchiveArtifacts(root: string): { artifacts: Map<string, Buffer>; errors: string[] } {
const archiveRoot = resolve(root, '.agents/notes/archived')
const errors: string[] = []
const allowedRootFiles = new Set(['AGENTS.md', 'manifest.json'])

if (!existsSync(resolve(archiveRoot, 'AGENTS.md'))) errors.push('archived/AGENTS.md is required')
const artifacts = new Map<string, Buffer>()
for (const entry of readdirSync(archiveRoot, { withFileTypes: true })) {
  if (entry.isFile()) {
    if (!allowedRootFiles.has(entry.name)) errors.push(`archived/${entry.name}: unexpected root file`)
    continue
  }
  if (!entry.isDirectory()) {
    errors.push(`archived/${entry.name}: only regular files and kind directories are allowed`)
    continue
  }
  if (!(AGENT_NOTE_CLASSES as readonly string[]).includes(entry.name)) {
    errors.push(`archived/${entry.name}/: unknown Agent Note kind`)
    continue
  }
  for (const child of readdirSync(resolve(archiveRoot, entry.name), { withFileTypes: true })) {
    const rel = `${entry.name}/${child.name}`
    if (!child.isFile()) {
      errors.push(`${rel}: archived kind directories contain regular files only`)
      continue
    }
    artifacts.set(rel, readFileSync(resolve(archiveRoot, rel)))
  }
}
return { artifacts, errors }

}

/** Read seals from a verified pre-change commit; absence there means an empty archive. */
export function readArchiveBaseline(root: string, ref: string): ArchiveManifest {
  const path = '.agents/notes/archived/manifest.json'
  try {
    runGit(root, ['cat-file', '-e', `${ref}^{commit}`], 'verify archive baseline')
    const entry = runGit(root, ['ls-tree', '--name-only', ref, '--', path], 'locate archive baseline').toString().trim()
    return entry === '' ? { version: 1, files: {} } : parseArchiveManifest(runGit(root, ['show', `${ref}:${path}`], 'read archive baseline').toString())
  } catch (error: unknown) {
    throw new Error(`archived/manifest.json: cannot read baseline ${JSON.stringify(ref)}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

export function checkArchive(root: string, writeMode = false, base?: string): Result {
const archiveRoot = resolve(root, '.agents/notes/archived')
const manifestPath = resolve(archiveRoot, 'manifest.json')
const { artifacts, errors } = readArchiveArtifacts(root)

if (realpathSync(runGit(root, ['rev-parse', '--show-toplevel'], 'locate Git root').toString().trim()) !== realpathSync(root)) throw new Error('--project must name the Git worktree root')

let manifest: ArchiveManifest = { version: 1, files: {} }
if (existsSync(manifestPath)) {
  try {
    manifest = parseArchiveManifest(readFileSync(manifestPath, 'utf8'))
  } catch (error: unknown) {
    errors.push(`archived/manifest.json: ${error instanceof Error ? error.message : String(error)}`)
  }
} else if (!writeMode) {
  errors.push('archived/manifest.json is required; seal new artifacts with `repo-seed notes seal --base <commit>`')
}

// CI supplies its trusted pre-change commit; an empty value must not fall back to HEAD.
const baselineRef = base ?? process.env.DSH_ARCHIVE_BASE_REF ?? 'HEAD'
if ((writeMode || process.env.CI) && base === undefined && process.env.DSH_ARCHIVE_BASE_REF === undefined) throw new Error('Notes archive requires an explicit trusted --base commit')
const baseline = readArchiveBaseline(root, baselineRef)
errors.push(...validateArchiveArtifacts(artifacts, baseline.files))
errors.push(...validateArchiveManifestExtension(baseline, manifest))

const extended = extendArchiveManifest(manifest, artifacts)
errors.push(...extended.errors)
if (!writeMode) {
  for (const path of extended.added) errors.push(`${path}: archived artifact is not sealed in manifest.json`)
}

if (errors.length > 0) {
  return checkResult('note-archive', [...artifacts.keys()].map(path => `.agents/notes/archived/${path}`), errors)
}

if (writeMode) {
  const rendered = renderArchiveManifest(extended.files)
  if (!existsSync(manifestPath) || readFileSync(manifestPath, 'utf8') !== rendered) {
    writeFileSync(manifestPath, rendered)
  }
  return checkResult('note-archive', extended.added.map(path => `.agents/notes/archived/${path}`), [], [`sealed ${extended.added.length} new artifact(s); existing seals unchanged.`])
} else {
  return checkResult('note-archive', [...artifacts.keys()].map(path => `.agents/notes/archived/${path}`))
}
}
