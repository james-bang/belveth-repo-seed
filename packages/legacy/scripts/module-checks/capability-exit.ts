/** Read-only dependency and Notes-history preflight for a host's explicit retained set. */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { AGENT_NOTE_CLASSES } from '../notes/agent-note-tree.ts'
import {
  extendArchiveManifest,
  parseArchiveManifest,
  validateArchiveArtifacts,
  validateArchiveManifestExtension,
  type ArchiveManifest,
} from '../notes/archived-agent-notes.ts'

const archivePath = '.agents/notes/archived'
const manifestPath = `${archivePath}/manifest.json`

/** Inspect actual host artifacts and the caller-supplied pre-change commit without repairing either. */
export function verifyCapabilityExit(seedRoot: string, hostRoot: string, retain: string[], base: string): string[] {
  const errors: string[] = []
  const host = resolve(hostRoot)
  function git(args: string[]): string {
    const result = spawnSync('git', args, { cwd: host, encoding: 'utf8' })
    if (result.error) throw result.error
    if (result.status !== 0) throw new Error(result.stderr.trim() || `git exited with status ${result.status}`)
    return result.stdout
  }
  try {
    const root = git(['rev-parse', '--show-toplevel']).trim()
    if (realpathSync(root) !== realpathSync(host)) return [`host ${host}: expected the Git root ${root}`]
  } catch (error) {
    return [`host ${host}: cannot read Git root: ${error instanceof Error ? error.message : String(error)}`]
  }
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/i.test(base)) {
    return [`baseline ${JSON.stringify(base)}: supply an explicit full pre-change commit SHA; HEAD is not a trusted baseline`]
  }
  try {
    git(['cat-file', '-e', `${base}^{commit}`])
  } catch (error) {
    return [`baseline ${base}: cannot read commit: ${error instanceof Error ? error.message : String(error)}`]
  }

  const manifest = JSON.parse(readFileSync(resolve(seedRoot, 'modules.json'), 'utf8')) as {
    foundation: { requires?: string[] }
    modules: Record<string, { requires?: string[] }>
  }
  const modules: Record<string, { requires?: string[] }> = { foundation: manifest.foundation, ...manifest.modules }
  const selected = new Set(retain)
  function checkDependencies(name: string, chain: string[]): void {
    if (chain.includes(name)) return
    const module = modules[name]
    if (!module) {
      errors.push(`retained capability ${name}: unknown capability in ${[...chain, name].join(' -> ')}`)
      return
    }
    for (const dependency of [...(name === 'foundation' ? [] : ['foundation']), ...module.requires ?? []]) {
      const next = [...chain, name, dependency]
      if (!selected.has(dependency)) errors.push(`retained capability ${name}: missing required dependency ${next.join(' -> ')}`)
      checkDependencies(dependency, [...chain, name])
    }
  }
  for (const name of selected) checkDependencies(name, [])

  const active: string[] = []
  function discoverActive(directory: string, lifecycleRoot: boolean): void {
    if (!existsSync(resolve(host, directory))) return
    for (const entry of readdirSync(resolve(host, directory), { withFileTypes: true })) {
      const path = `${directory}/${entry.name}`
      if (entry.isDirectory()) discoverActive(path, false)
      else if (/\.(?:md|i18n\.yaml)$/.test(entry.name)
        && !(lifecycleRoot && ['AGENTS.md', 'CLAUDE.md'].includes(entry.name))) active.push(path)
    }
  }
  for (const lifecycle of ['proposed', 'implemented', 'rejected']) discoverActive(`.agents/notes/${lifecycle}`, true)

  const artifacts = new Map<string, Buffer>()
  function discoverArchive(directory: string): void {
    for (const entry of readdirSync(resolve(host, archivePath, directory), { withFileTypes: true })) {
      const path = directory ? `${directory}/${entry.name}` : entry.name
      if (!directory && ['AGENTS.md', 'manifest.json'].includes(entry.name) && entry.isFile()) continue
      if (entry.isDirectory()) {
        if (directory) errors.push(`${archivePath}/${path}: archived kind directories contain regular files only`)
        else if (!(AGENT_NOTE_CLASSES as readonly string[]).includes(entry.name)) errors.push(`${archivePath}/${path}: unknown Agent Note kind`)
        discoverArchive(path)
      }
      else if (entry.isFile()) artifacts.set(path, readFileSync(resolve(host, archivePath, path)))
      else errors.push(`${archivePath}/${path}: archived artifacts must be regular files`)
    }
  }
  if (existsSync(resolve(host, archivePath))) {
    if (statSync(resolve(host, archivePath)).isDirectory()) discoverArchive('')
    else errors.push(`${archivePath}: expected an archive directory`)
  }

  let current: ArchiveManifest = { version: 1, files: {} }
  let baseline: ArchiveManifest = { version: 1, files: {} }
  const currentManifestExists = existsSync(resolve(host, manifestPath))
  if (currentManifestExists) {
    try {
      current = parseArchiveManifest(readFileSync(resolve(host, manifestPath), 'utf8'))
    } catch (error) {
      errors.push(`${manifestPath}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const baselinePaths = git(['ls-tree', '-r', '--name-only', '-z', base, '--', archivePath]).split('\0').filter(Boolean)
  const baselineManifestExists = baselinePaths.includes(manifestPath)
  const baselineArtifacts = baselinePaths.filter(path => ![manifestPath, `${archivePath}/AGENTS.md`].includes(path))
  if (baselineManifestExists) {
    try {
      baseline = parseArchiveManifest(git(['show', `${base}:${manifestPath}`]))
    } catch (error) {
      errors.push(`${manifestPath}: cannot read baseline ${base}: ${error instanceof Error ? error.message : String(error)}`)
    }
  } else if (baselineArtifacts.length) {
    errors.push(`${manifestPath}: baseline ${base} has archived artifacts but no sealing manifest`)
  }

  const frozen = artifacts.size > 0 || Object.keys(current.files).length > 0
    || Object.keys(baseline.files).length > 0 || baselineArtifacts.length > 0
  if (frozen) {
    if (!currentManifestExists) errors.push(`${manifestPath}: required for current or baseline ${base} frozen history`)
    if (!existsSync(resolve(host, archivePath, 'AGENTS.md'))) errors.push(`${archivePath}/AGENTS.md: required for frozen history`)
  }
  errors.push(...validateArchiveArtifacts(artifacts).map(error => `${archivePath}/${error}`))
  errors.push(...validateArchiveManifestExtension(baseline, current).map(error => `${archivePath}/${error} (baseline ${base})`))
  const sealed = extendArchiveManifest(current, artifacts)
  errors.push(...sealed.errors.map(error => `${archivePath}/${error}`))
  errors.push(...sealed.added.map(path => `${archivePath}/${path}: archived artifact is not sealed in manifest.json`))

  const missingProtection = ['notes', 'foundation'].filter(name => !selected.has(name))
  if (missingProtection.length) {
    for (const path of active.sort()) {
      errors.push(`${path}: active Agent Note artifact requires retained notes and foundation; missing ${missingProtection.join(', ')}`)
    }
    if (frozen) errors.push(`${archivePath}: current or baseline ${base} frozen history requires retained notes and foundation; missing ${missingProtection.join(', ')}`)
  }
  if (!selected.has('i18n')) {
    for (const path of active.filter(path => /\.(?:zh\.md|i18n\.yaml)$/.test(path)).sort()) {
      errors.push(`${path}: active bilingual Agent Note artifact requires retained i18n; commit the confirmed pair and complete its English-only conversion before exit`)
    }
  }
  return [...new Set(errors)]
}
