/** Verify and append-seal the frozen Agent Note archive. */

import { checkResult, message, type Result } from '../../result.ts'
import { runGit } from '../../workspace/src/git.ts'
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { AGENT_NOTE_CLASSES } from './agent-note-tree.ts'
import { noteRecordFiles } from './record-files.ts'
import {
  extendArchiveManifest,
  parseArchiveManifest,
  renderArchiveManifest,
  validateArchiveArtifacts,
  validateArchiveDocuments,
  validateArchiveManifestExtension,
  type ArchiveManifest,
} from './archived-agent-notes.ts'

const archiveDirectory = '.agents/notes/archived'

export type BeforeSeal = (snapshot: {
  readonly root: string
  readonly artifacts: ReadonlyMap<string, Buffer>
  readonly baseline: Readonly<ArchiveManifest>
  readonly sources: Iterable<string>
}) => Iterable<{
  readonly files: readonly string[]
  readonly errors: readonly string[]
  readonly documents?: ReadonlyMap<string, Buffer>
}>

type ArchiveMode =
  | { kind: 'check'; base?: string }
  | { kind: 'seal'; base: string; beforeSeal?: BeforeSeal }

/** Read regular archived artifacts without interpreting attachment formats. */
function readArchiveArtifacts(root: string): { artifacts: Map<string, Buffer>; errors: string[] } {
  const archiveRoot = resolve(root, archiveDirectory)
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
function readArchiveBaseline(root: string, ref: string): ArchiveManifest {
  const path = `${archiveDirectory}/manifest.json`
  try {
    runGit(root, ['cat-file', '-e', `${ref}^{commit}`], 'verify archive baseline')
    const entry = runGit(root, ['ls-tree', '--name-only', ref, '--', path], 'locate archive baseline').toString().trim()
    return entry === '' ? { version: 1, files: {} } : parseArchiveManifest(runGit(root, ['show', `${ref}:${path}`], 'read archive baseline').toString())
  } catch (error: unknown) {
    throw new Error(`archived/manifest.json: cannot read baseline ${JSON.stringify(ref)}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function requireGitWorktreeRoot(root: string) {
  if (realpathSync(runGit(root, ['rev-parse', '--show-toplevel'], 'locate Git root').toString().trim()) !== realpathSync(root)) throw new Error('--project must name the Git worktree root')
}

export function validateNotesInit(root: string): void {
  const docsOnly = 'For a new project, use --checks docs to adopt documentation only.'
  try {
    requireGitWorktreeRoot(root)
  } catch (cause) {
    throw new Error(`Notes requires a Git worktree root. Run init from the root of a Git repository. ${docsOnly} ${message(cause)}`, { cause })
  }
  const base = process.env.DSH_ARCHIVE_BASE_REF
  if (process.env.CI && base === undefined) {
    throw new Error(`Notes requires a trusted Git baseline in CI. Set DSH_ARCHIVE_BASE_REF to a trusted pre-change commit. ${docsOnly}`)
  }
  try {
    readArchiveBaseline(root, base ?? 'HEAD')
  } catch (cause) {
    const fix = base === undefined ? 'Create the first Git commit if the repository is new.'
      : 'Set DSH_ARCHIVE_BASE_REF to a trusted pre-change commit available in this worktree.'
    throw new Error(`Notes requires a usable Git baseline. ${fix} ${docsOnly} ${message(cause)}`, { cause })
  }
}

export function checkArchive(root: string, base?: string): Result {
  return verifyArchive(root, { kind: 'check', base })
}

export function sealNotes(root: string, base: string, beforeSeal?: BeforeSeal): Result {
  return verifyArchive(root, { kind: 'seal', base, beforeSeal })
}

function verifyArchive(root: string, mode: ArchiveMode): Result {
  const manifestPath = resolve(root, archiveDirectory, 'manifest.json')
  const { artifacts, errors } = readArchiveArtifacts(root)

  requireGitWorktreeRoot(root)

  const base = mode.base ?? process.env.DSH_ARCHIVE_BASE_REF
  if (process.env.CI && base === undefined) throw new Error('Notes archive requires an explicit trusted --base commit')
  const baseline = readArchiveBaseline(root, base ?? 'HEAD')

  if (mode.kind === 'seal' && mode.beforeSeal) {
    const groups = noteRecordFiles(artifacts.keys())
    const preparationErrors = [...errors, ...groups.errors]
    const files: string[] = []
    for (const preparation of mode.beforeSeal({ root, artifacts, baseline, sources: groups.records.keys() })) {
      files.push(...preparation.files)
      if (preparation.documents) preparationErrors.push(...validateArchiveDocuments(preparation.documents))
      preparationErrors.push(...preparation.errors)
    }
    if (preparationErrors.length) return checkResult('note-archive-preparation', files, preparationErrors)
  }

  let manifest: ArchiveManifest = { version: 1, files: {} }
  let manifestBytes: string | undefined
  if (existsSync(manifestPath)) {
    try {
      manifestBytes = readFileSync(manifestPath, 'utf8')
      manifest = parseArchiveManifest(manifestBytes)
    } catch (error: unknown) {
      errors.push(`archived/manifest.json: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else if (mode.kind === 'check') {
    errors.push('archived/manifest.json is required; seal new artifacts with `repo-seed notes seal --base <commit>`')
  }

  errors.push(...validateArchiveArtifacts(artifacts, baseline.files))
  errors.push(...validateArchiveManifestExtension(baseline, manifest))

  const extended = extendArchiveManifest(manifest, artifacts)
  errors.push(...extended.errors)
  if (mode.kind === 'check') {
    for (const path of extended.added) errors.push(`${path}: archived artifact is not sealed in manifest.json`)
  }

  if (errors.length > 0 || mode.kind === 'check') {
    return checkResult('note-archive', [...artifacts.keys()].map(path => `${archiveDirectory}/${path}`), errors)
  }

  const rendered = renderArchiveManifest(extended.files)
  if (manifestBytes !== rendered) {
    const current = readArchiveArtifacts(root)
    const sameArtifacts = current.artifacts.size === artifacts.size
      && [...current.artifacts].every(([path, bytes]) => artifacts.get(path)?.equals(bytes))
    const currentManifest = existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8') : undefined
    if (current.errors.length || !sameArtifacts || currentManifest !== manifestBytes) {
      return checkResult('note-archive', [], ['Archive changed during sealing. Review the files and retry.'])
    }
    writeFileSync(manifestPath, rendered)
  }
  return checkResult('note-archive', extended.added.map(path => `${archiveDirectory}/${path}`), [], [`sealed ${extended.added.length} new artifact(s); existing seals unchanged.`])
}
