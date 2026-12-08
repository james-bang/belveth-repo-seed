import { strict as assert } from 'node:assert';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '../..');
function logicalPath(file: string) {
  return relative(root, file).split('\\').join('/');
}
function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? files(join(directory, entry.name)) : entry.name.endsWith('.ts') ? [join(directory, entry.name)] : []);
}

const shared = new Set(['formats', 'workspace', 'okf', 'adoption', 'writing']);
function domain(path: string) {
  return path.startsWith('foundation/src/') ? path.split('/')[2] : path.split('/')[1];
}

test('modules retain inward imports and an acyclic dependency graph', () => {
  const graph = new Map<string, string[]>();
  const sources = [join(root, 'modules/module.ts'), join(root, 'modules/result.ts'), join(root, 'cli/checks.ts')];
  const remaining = join(root, 'foundation/src');
  if (existsSync(remaining)) sources.push(...files(remaining));
  const directory = join(root, 'modules');
  for (const module of readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
    const implementation = join(directory, module.name, 'src');
    if (existsSync(implementation)) sources.push(...files(implementation));
    const entry = join(directory, module.name, 'module.ts');
    if (existsSync(entry)) sources.push(entry);
  }
  for (const file of sources) {
    const owner = logicalPath(file);
    const from = domain(owner);
    const targets: string[] = [];
    const ast = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node) => {
      let specifier: ts.Expression | undefined;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier;
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0];
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) specifier = node.argument.literal;
      if (specifier && ts.isStringLiteral(specifier) && from === 'formats') {
        assert.ok(!/^(?:node:)?(?:fs(?:\/promises)?|child_process)$/.test(specifier.text), `${owner} imports host access: ${specifier.text}`);
      }
      if (specifier && ts.isStringLiteral(specifier) && specifier.text.startsWith('.')) {
        const target = logicalPath(resolve(dirname(file), specifier.text));
        const to = domain(target);
        targets.push(target);
        const contract = target === 'modules/module.ts' || target === 'modules/result.ts';
        if (owner === 'cli/checks.ts') assert.equal(target, 'modules/result.ts', `${owner} imports selected policy: ${target}`);
        else assert.ok(target.startsWith('modules/') || target.startsWith('foundation/src/'), `${owner} imports app code: ${target}`);
        if (shared.has(from!) && from !== to) assert.ok(contract || shared.has(to!), `${owner} imports product policy: ${target}`);
        if (from === 'formats' && from !== to) assert.ok(contract, `${owner} imports non-format logic: ${target}`);
        if (from === 'notes') assert.notEqual(to, 'i18n', `${owner} imports i18n: ${target}`);
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    graph.set(owner, targets);
  }
  const complete = new Set<string>();
  const pending = new Set<string>();
  function visit(file: string) {
    assert.ok(!pending.has(file), `Static dependency cycle through ${[...pending, file].join(' -> ')}`);
    if (complete.has(file)) return;
    pending.add(file);
    for (const target of graph.get(file) ?? []) if (graph.has(target)) visit(target);
    pending.delete(file);
    complete.add(file);
  }
  for (const file of graph.keys()) visit(file);
});
