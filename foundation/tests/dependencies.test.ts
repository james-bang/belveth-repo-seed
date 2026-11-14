import { strict as assert } from 'node:assert';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const root = resolve(import.meta.dirname, '../..');
function logicalPath(file: string) {
  return relative(root, file).split('\\').join('/').replace(/^foundation\/src\//, 'foundation/');
}
function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? files(join(directory, entry.name)) : entry.name.endsWith('.ts') ? [join(directory, entry.name)] : []);
}

type Domain = 'module' | 'formats' | 'workspace' | 'okf' | 'i18n' | 'checks' | 'adoption' | 'result';
const domains: Record<string, Domain> = {
  formats: 'formats', workspace: 'workspace', okf: 'okf', i18n: 'i18n', checks: 'checks', adoption: 'adoption',
};
const allowed: Record<Domain, readonly Domain[]> = {
  module: ['result'], result: [], formats: ['result'], workspace: ['formats', 'result'], okf: ['formats', 'result'],
  i18n: ['formats', 'workspace', 'result'], checks: ['formats', 'workspace', 'result'],
  adoption: ['formats', 'workspace', 'i18n', 'result'],
};
const domainOf = (path: string): Domain | undefined => path === 'foundation/module.ts' ? 'module' : path === 'foundation/result.ts' ? 'result' : domains[path.split('/')[1]!];

test('foundation and modules retain inward imports and an acyclic dependency graph', () => {
  const graph = new Map<string, string[]>();
  const sources = files(join(root, 'foundation/src'));
  const directory = join(root, 'modules');
  for (const module of existsSync(directory) ? readdirSync(directory) : []) {
    const implementation = join(directory, module, 'src');
    if (existsSync(implementation)) sources.push(...files(implementation));
    sources.push(join(directory, module, 'module.ts'));
  }
  for (const file of sources) {
    const owner = logicalPath(file);
    if (owner.startsWith('foundation/')) assert.ok(domainOf(owner), `Unknown foundation owner: ${owner}`);
    const targets: string[] = [];
    const ast = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const visit = (node: ts.Node) => {
      let specifier: ts.Expression | undefined;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) specifier = node.moduleSpecifier;
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) specifier = node.arguments[0];
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) specifier = node.argument.literal;
      if (specifier && ts.isStringLiteral(specifier) && owner.startsWith('foundation/formats/')) {
        assert.ok(!/^(?:node:)?(?:fs(?:\/promises)?|child_process)$/.test(specifier.text), `${owner} imports host access: ${specifier.text}`);
      }
      if (specifier && ts.isStringLiteral(specifier) && specifier.text.startsWith('.')) {
        const target = logicalPath(resolve(dirname(file), specifier.text));
        targets.push(target);
        if (owner.startsWith('foundation/')) {
          assert.ok(target.startsWith('foundation/'), `${owner} imports outside foundation: ${target}`);
          const from = domainOf(owner), to = domainOf(target);
          assert.ok(from && to, `Unknown foundation owner: ${owner} -> ${target}`);
          assert.ok(from === to || allowed[from].includes(to), `${owner} imports forbidden domain: ${target}`);
          if (owner === 'foundation/checks/run.ts') assert.equal(target, 'foundation/result.ts', `${owner} imports selected policy: ${target}`);
        }
        if (owner.startsWith('modules/')) {
          const module = owner.split('/')[1];
          if (module === 'notes') assert.ok(!target.startsWith('foundation/i18n/'), `${owner} imports i18n: ${target}`);
          assert.ok(target.startsWith('foundation/') || target.startsWith(`modules/${module}/`), `${owner} imports outside its module or foundation: ${target}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    if (owner.startsWith('foundation/') || owner.startsWith('modules/')) graph.set(owner, targets);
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
