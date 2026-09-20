/** Check seed delivery ownership and declared dependency/check closure; not host behavior or prose semantics. */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { uniqueRepoFiles } from '../../scripts/shared/repo-files.ts'

interface Module { requires?: string[]; files: string[]; checks?: string[] }

export function verifyCapabilities(root: string): string[] {
  const manifest = JSON.parse(readFileSync(resolve(root, 'migration/modules.json'), 'utf8')) as { foundation: Module; modules: Record<string, Module> }
  const { scripts } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
  const violations: string[] = []
  const modules = manifest.modules
  const owners = new Map<string, string>()
  const delivered = new Map<string, Set<string>>()
  for (const [name, module] of Object.entries({ foundation: manifest.foundation, ...modules })) {
    const files = new Set<string>()
    delivered.set(name, files)
    for (const path of module.files) {
      const absolute = resolve(root, path)
      if (!existsSync(absolute)) {
        violations.push(`${name}: missing delivery path ${path}`)
        continue
      }
      const expanded = uniqueRepoFiles(root, [statSync(absolute).isDirectory() ? `${path}/**/*` : path])
      for (const file of expanded) {
        const filename = relative(root, file.abs)
        const owner = owners.get(file.real)
        if (owner) violations.push(`${name}: duplicate delivery ${filename}; already owned by ${owner}`)
        else owners.set(file.real, name)
        files.add(filename)
      }
    }
    for (const dependency of module.requires ?? []) {
      if (!modules[dependency]) violations.push(`${name}: unknown dependency ${dependency}`)
    }
  }
  const visited = new Set<string>()
  function visit(name: string, chain: string[]): void {
    if (chain.includes(name)) {
      violations.push(`${name}: dependency cycle ${[...chain, name].join(' -> ')}`)
      return
    }
    if (visited.has(name)) return
    visited.add(name)
    for (const dependency of modules[name]!.requires ?? []) if (modules[dependency]) visit(dependency, [...chain, name])
  }
  for (const name of Object.keys(modules)) visit(name, [])
  for (const [name, module] of Object.entries({ foundation: manifest.foundation, ...modules })) {
    const closure = new Set(['foundation', name])
    for (const dependency of closure) for (const required of modules[dependency]?.requires ?? []) if (modules[required]) closure.add(required)
    const available = new Set([...closure].flatMap(dependency => [...delivered.get(dependency)!]))
    for (const check of module.checks ?? []) {
      const command = scripts[check]
      if (!command) {
        violations.push(`${name}: declared check ${check} is absent from package.json`)
        continue
      }
      // Seed declares direct tsx checks; shell composition belongs to package aggregates.
      const entry = /^tsx ([\w./-]+\.ts)$/.exec(command)?.[1]
      if (!entry) violations.push(`${name}: check ${check} must declare a direct local tsx entry; got ${command}`)
      else if (!available.has(entry)) violations.push(`${name}: check ${check} entry ${entry} is not delivered by its required closure`)
    }
  }
  return violations
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const violations = verifyCapabilities(resolve(import.meta.dirname, '../..'))
  if (violations.length) {
    console.error(`verify-capabilities:\n${violations.join('\n')}`)
    process.exit(1)
  }
  console.log('verify-capabilities: dependencies, unique file ownership and local check delivery are valid.')
}
