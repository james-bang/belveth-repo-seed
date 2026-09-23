/** Check managed delivery ownership, static dependency edges and local check closure. */
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import ts from 'typescript'
import { parseMarkdown, splitMarkdownUrlTarget, visitMarkdown } from '../markdown/markdown.ts'
import { uniqueRepoFiles } from '../repository/repo-files.ts'
import { conditionalSkillLinks } from '../markdown/conditional-links.ts'

interface Module { requires?: string[]; files: string[]; checks?: string[] }
interface Manifest {
  managed: { include: string[]; exceptions: { path: string; reason: string }[] }
  foundation: Module
  modules: Record<string, Module>
}

/** Validate the seed's declared materials and statically identifiable local references. */
export function verifyCapabilities(root: string): string[] {
  const manifest = JSON.parse(readFileSync(resolve(root, 'modules.json'), 'utf8')) as Manifest
  const { scripts } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as { scripts: Record<string, string> }
  const violations: string[] = []
  const modules: Record<string, Module> = { foundation: manifest.foundation, ...manifest.modules }
  const owners = new Map<string, string>()
  const delivered = new Map<string, Set<string>>()
  const repoPath = (absolute: string) => relative(root, absolute).split(sep).join('/')
  for (const [name, module] of Object.entries(modules)) {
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
        const filename = repoPath(file.abs)
        const owner = owners.get(file.real)
        if (owner) violations.push(`${name}: duplicate delivery ${filename}; already owned by ${owner}`)
        else owners.set(file.real, name)
        files.add(filename)
      }
    }
    for (const dependency of module.requires ?? []) {
      if (!modules[dependency]) violations.push(`${name}: unknown dependency ${dependency}`)
      if (name === 'foundation') violations.push(`foundation: must not require upper capability ${dependency}`)
    }
  }
  const managed = uniqueRepoFiles(root, manifest.managed.include)
  const exceptions = new Set<string>()
  for (const exception of manifest.managed.exceptions) {
    if (!exception.reason.trim() || /[*?\[]/.test(exception.path)) {
      violations.push(`managed: exception ${exception.path} must name one file and a reason`)
      continue
    }
    if (exceptions.has(exception.path)) violations.push(`managed: duplicate exception ${exception.path}`)
    exceptions.add(exception.path)
    if (!managed.some(file => repoPath(file.abs) === exception.path)) violations.push(`managed: exception ${exception.path} is outside the discovered file scope`)
    else if (owners.has(realpathSync(resolve(root, exception.path)))) violations.push(`managed: exception ${exception.path} is also owned by ${owners.get(realpathSync(resolve(root, exception.path)))}`)
  }
  for (const file of managed) {
    const filename = repoPath(file.abs)
    if (!owners.has(file.real) && !exceptions.has(filename)) violations.push(`managed: unowned material ${filename}`)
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
  for (const [name, module] of Object.entries(modules)) {
    const closure = new Set(['foundation', name])
    for (const dependency of closure) {
      if (dependency === 'foundation') continue
      for (const required of modules[dependency]?.requires ?? []) if (modules[required]) closure.add(required)
    }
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
    for (const file of delivered.get(name)!) {
      const absolute = resolve(root, file)
      const checkTarget = (target: string, line: number, ref: string, kind: 'import' | 'link'): void => {
        const prefix = `${name}: ${file}:${line} ${kind} ${ref}`
        const targetPath = repoPath(target)
        if (kind === 'link' && targetPath === '') {
          violations.push(`${prefix} targets the host repository root without delivered ownership; bind tasks through AGENTS.md`)
          return
        }
        if (targetPath === 'migration' || targetPath.startsWith('migration/')
          || targetPath === 'scripts/module-checks' || targetPath.startsWith('scripts/module-checks/')
          || targetPath === 'tests/adoption' || targetPath.startsWith('tests/adoption/')) {
          violations.push(`${prefix} targets seed maintenance ${targetPath}; capabilities must not depend on seed maintenance`)
          return
        }
        if (!existsSync(target)) {
          violations.push(`${prefix} has missing local target ${targetPath}`)
          return
        }
        if (targetPath === '..' || targetPath.startsWith('../')) {
          violations.push(`${prefix} targets ${targetPath} outside the seed without delivered ownership`)
          return
        }
        const canonical = realpathSync(target)
        const canonicalPath = repoPath(canonical)
        if (canonicalPath === 'migration' || canonicalPath.startsWith('migration/')
          || canonicalPath === 'scripts/module-checks' || canonicalPath.startsWith('scripts/module-checks/')
          || canonicalPath === 'tests/adoption' || canonicalPath.startsWith('tests/adoption/')) {
          violations.push(`${prefix} targets seed maintenance ${canonicalPath}; capabilities must not depend on seed maintenance`)
          return
        }
        // Only these root instruction entries bind host facts and task routing.
        if (kind === 'link' && ['AGENTS.md', 'CLAUDE.md'].includes(targetPath)) return
        if (kind === 'import' && statSync(target).isDirectory()) {
          violations.push(`${prefix} has no resolvable local module entry at ${targetPath}`)
          return
        }
        const targets = statSync(target).isDirectory()
          ? uniqueRepoFiles(root, [`${targetPath.replace(/\/$/, '')}/**/*`]).map(item => item.real)
          : [canonical]
        if (!targets.length) violations.push(`${prefix} targets ${targetPath} without delivered ownership`)
        const targetOwners = new Set<string>()
        for (const item of targets) {
          const owner = owners.get(item)
          if (!owner) violations.push(`${prefix} targets ${repoPath(item)} without delivered ownership`)
          else targetOwners.add(owner)
        }
        for (const owner of targetOwners) {
          const conditional = conditionalSkillLinks[file]
          if (kind === 'link' && name === 'foundation' && conditional?.module === owner && conditional.targets.includes(targetPath) && canonicalPath === targetPath) continue
          if (!closure.has(owner)) violations.push(`${prefix} targets ${targetPath} owned by ${owner}; outside required closure [${[...closure].join(', ')}] (${name} -> ${owner})`)
        }
      }
      if (/\.[cm]?tsx?$/.test(file)) {
        const source = ts.createSourceFile(absolute, readFileSync(absolute, 'utf8'), ts.ScriptTarget.Latest, true)
        const scan = (node: ts.Node): void => {
          let specifier: ts.Expression | undefined
          if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier
          else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0]
          else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) specifier = node.argument.literal
          else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) specifier = node.moduleReference.expression
          if (specifier && ts.isStringLiteralLike(specifier) && (specifier.text.startsWith('.') || specifier.text.startsWith('/'))) {
            const resolved = ts.resolveModuleName(specifier.text, absolute, { moduleResolution: ts.ModuleResolutionKind.NodeNext, module: ts.ModuleKind.NodeNext }, ts.sys).resolvedModule
            checkTarget(resolved?.resolvedFileName ?? resolve(dirname(absolute), specifier.text), source.getLineAndCharacterOfPosition(specifier.getStart(source)).line + 1, specifier.text, 'import')
          }
          ts.forEachChild(node, scan)
        }
        scan(source)
      } else if (file.endsWith('.md')) {
        visitMarkdown(parseMarkdown(readFileSync(absolute, 'utf8')), node => {
          if (node.type !== 'link' && node.type !== 'image' && node.type !== 'definition') return
          if (node.url.startsWith('#') || node.url.startsWith('//') || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(node.url)) return
          const raw = splitMarkdownUrlTarget(node.url).path
          let target: string
          try { target = decodeURIComponent(raw) } catch {
            violations.push(`${name}: ${file}:${node.position?.start.line ?? 0} link ${node.url} has invalid URL encoding`)
            return
          }
          const resolved = target === '' ? absolute : target.startsWith('/') ? resolve(root, `.${target}`) : resolve(dirname(absolute), target)
          checkTarget(resolved, node.position?.start.line ?? 0, node.url, 'link')
        })
      }
    }
  }
  return violations
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) {
  const root = resolve(import.meta.dirname, '../..')
  let violations: string[]
  if (process.argv.length === 2) violations = verifyCapabilities(root)
  else {
    let values: { host?: string; retain?: string; base?: string }
    try {
      values = parseArgs({ options: { host: { type: 'string' }, retain: { type: 'string' }, base: { type: 'string' } }, allowPositionals: false }).values
    } catch (error) {
      console.error(`verify-capabilities: ${error instanceof Error ? error.message : String(error)}`)
      process.exit(1)
    }
    if (values.host === undefined || values.retain === undefined || values.base === undefined) {
      console.error('verify-capabilities: host exit preflight requires --host <git-root> --retain <comma-separated capabilities or empty string> --base <trusted-commit-sha>')
      process.exit(1)
    }
    const { verifyCapabilityExit } = await import('./capability-exit.ts')
    violations = verifyCapabilityExit(root, values.host, values.retain === '' ? [] : values.retain.split(','), values.base)
  }
  if (violations.length) {
    console.error(`verify-capabilities:\n${violations.join('\n')}`)
    process.exit(1)
  }
  console.log(process.argv.length === 2
    ? 'verify-capabilities: managed ownership, static dependencies and local check delivery are valid.'
    : 'verify-capabilities: host exit dependency and Notes history preflight passed; host was not modified.')
}
