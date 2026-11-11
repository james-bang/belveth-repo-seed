import type { Diagnostic } from '../foundation/diagnostics/types.ts';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import ignore, { type Ignore } from 'ignore';
import { isMap, LineCounter, parseDocument } from 'yaml';
import { inside, present, projectPath } from '../foundation/repository/paths.ts'
import { loadConfig } from '../foundation/config/load.ts';
import { resolveNativeMarkdownlintConfig } from './markdown-config.ts';
import { FRONTMATTER_RE } from './frontmatter.ts';
import { compileAppliesTo } from './applies-to.ts';
import { DEFAULT_MARKDOWNLINT_CONFIG } from './default-config.ts';
import { frontmatterSchemaCompileError, validateFrontmatterSource } from './frontmatter-validate.ts';
import { runMarkdownlint } from './markdownlint-runner.ts';
import { runOkfFrontmatterRules } from './okf-frontmatter/registry.ts';
import { runOkfProjectRules } from './okf-project/rules.ts';
import { selectEnabledOkfRules } from './okf-rules.ts';
import { runOkfRules } from './okf-runner.ts';
import type { LintDiagnostic } from './types.ts';
import { message, type Result } from '../foundation/diagnostics/result.ts';

function filesInScope(root: string, content: string): string[] {
  const files: string[] = [];
  const extra = projectPath(root, '.belvethignore');
  const extraIgnore = ignore().add(present(extra) ? readFileSync(extra, 'utf8') : '');
  function walk(dir: string, inherited: { dir: string; rules: Ignore }[]) {
    if (present(join(dir, 'SKILL.md'))?.isFile()) return;
    const gitignore = projectPath(root, join(dir, '.gitignore'));
    const layers = present(gitignore) ? [...inherited, { dir, rules: ignore().add(readFileSync(gitignore, 'utf8')) }] : inherited;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.isSymbolicLink()) continue;
      const path = join(dir, entry.name);
      const suffix = entry.isDirectory() ? '/' : '';
      if (extraIgnore.ignores(relative(root, path) + suffix)) continue;
      let excluded = false;
      for (const layer of layers) {
        const match = layer.rules.test(relative(layer.dir, path) + suffix);
        if (match.ignored) excluded = true;
        if (match.unignored) excluded = false;
      }
      if (excluded) continue;
      if (entry.isDirectory()) {
        if (inside(content, path) || inside(path, content)) walk(path, layers);
      } else if (entry.isFile() && inside(content, path) && /\.mdx?$/i.test(entry.name)) files.push(path);
    }
  }
  walk(root, []);
  return files.sort();
}
function yamlFindings(text: string, file: string): Diagnostic[] {
  if (!/^---[ \t]*\r?\n/.test(text)) return [];
  const match = text.match(FRONTMATTER_RE);
  const make = (message: string, line = 1, column = 1): Diagnostic => ({ file, line, column, message, source: 'frontmatter', code: 'yaml-syntax', severity: 'error' });
  if (!match) return [make('Unclosed YAML frontmatter')];
  const counter = new LineCounter();
  const doc = parseDocument(match[1] ?? '', { lineCounter: counter });
  if (doc.errors.length) return doc.errors.map(error => {
    const position = counter.linePos(error.pos[0]);
    return make(error.message, position.line + 1, position.col);
  });
  if (doc.contents !== null && !isMap(doc.contents)) return [make('Frontmatter must be a YAML mapping', 2)];
  return [];
}
function diagnostic(file: string, item: LintDiagnostic): Diagnostic {
  return { file, line: item.range.start.line + 1, column: item.range.start.character + 1, source: item.source, code: item.code, severity: item.severity, message: item.message };
}
export function lintWiki(root: string, requested?: string): Result {
  const result: Result = { status: 'passed', fileCount: 0, ran: [], diagnostics: [], failures: [] };
  const ran = new Set<string>();
  let active: string | undefined;
  try {
    const { config } = loadConfig(root);
    const content = projectPath(root, config.content!.dir);
    if (!present(content)?.isDirectory()) throw new Error(`Content directory does not exist: ${config.content!.dir}`);
    const target = requested === undefined ? content : projectPath(root, requested);
    if (!inside(content, target)) throw new Error('Lint target is outside the configured content directory');
    const stat = present(target);
    if (!stat || (!stat.isDirectory() && !stat.isFile())) throw new Error(`Invalid lint target: ${requested}`);
    const files = filesInScope(root, content).filter(path => stat.isDirectory() ? inside(target, path) : path === target);
    if (!files.length) throw new Error('No files in the requested lint scope');
    const mappings = config.schemas.map(mapping => {
      const scope = compileAppliesTo(mapping.appliesTo);
      if (scope.invalidPatterns.length || scope.suspiciousPatterns.length) throw new Error(`Invalid extensionless appliesTo: ${JSON.stringify(mapping.appliesTo)}`);
      const value: unknown = JSON.parse(readFileSync(projectPath(root, mapping.file), 'utf8'));
      if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Schema must be an object: ${mapping.file}`);
      const schema = value as Record<string, unknown>;
      const problem = frontmatterSchemaCompileError(schema);
      if (problem) throw new Error(`${mapping.file}: ${problem}`);
      if (target === content && !files.some(file => /\.md$/i.test(file) && scope.matches(relative(content, file)))) throw new Error(`Schema mapping matches no Markdown documents: ${mapping.file}`);
      return { ...mapping, schema, scope };
    });
    // Prepare native configs before any document check; malformed config is execution failure.
    const configs = new Map(files.filter(file => /\.md$/i.test(file)).map(file => {
      const found = resolveNativeMarkdownlintConfig(dirname(file), root);
      if (found?.problems.length) throw new Error(found.problems.join('; '));
      return [file, found?.rules ?? DEFAULT_MARKDOWNLINT_CONFIG] as const;
    }));
    ran.add('okf-project');
    for (const finding of runOkfProjectRules(files.map(file => relative(content, file)), undefined)) {
      result.diagnostics!.push({ file: relative(root, join(content, finding.file)), line: 1, column: 1, source: 'okf', code: finding.code, severity: 'warning', message: finding.message });
    }
    for (const file of files) {
      if (!/\.md$/i.test(file)) continue;
      const name = relative(content, file);
      const projectFile = relative(root, file);
      active = name;
      const text = readFileSync(file, 'utf8');
      ran.add('frontmatter-syntax');
      const syntax = yamlFindings(text, projectFile);
      result.diagnostics!.push(...syntax);
      if (!syntax.length) {
        ran.add('okf');
        result.diagnostics!.push(...runOkfFrontmatterRules(text, undefined, name).map(item => diagnostic(projectFile, item)));
        result.diagnostics!.push(...runOkfRules(text, selectEnabledOkfRules(undefined), active).map(item => diagnostic(projectFile, item)));
        const selected = mappings.filter(mapping => mapping.scope.matches(name));
        if (selected.length) {
          ran.add('frontmatter-schema');
          result.diagnostics!.push(...validateFrontmatterSource(text, selected).map(item => diagnostic(projectFile, item)));
        }
      }
      ran.add('markdownlint');
      result.diagnostics!.push(...runMarkdownlint(text, configs.get(file)!).map(item => diagnostic(projectFile, item)));
      result.fileCount!++;
      (result.files ??= []).push(projectFile);
    }
    if (result.diagnostics!.length) result.status = 'findings';
  } catch (error) {
    result.status = 'failed';
    result.failures.push({ message: message(error), ...(active ? { path: active, base: 'content' as const } : {}) });
  }
  result.ran = [...ran];
  return result;
}
