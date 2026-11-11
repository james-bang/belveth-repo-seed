import { strict as assert } from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import ts from 'typescript';

const source = resolve(import.meta.dirname, '../../src');
function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? files(join(directory, entry.name)) : entry.name.endsWith('.ts') ? [join(directory, entry.name)] : []);
}

test('foundation and modules retain inward imports and an acyclic dependency graph', () => {
  const graph = new Map<string, string[]>();
  for (const file of files(source)) {
    const owner = relative(source, file).replaceAll('\\', '/');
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
        const target = relative(source, resolve(dirname(file), specifier.text)).replaceAll('\\', '/');
        targets.push(target);
        if (owner.startsWith('foundation/')) {
          assert.ok(target.startsWith('foundation/'), `${owner} imports outside foundation: ${target}`);
          if (/^foundation\/repository\//.test(owner)) {
            assert.match(target, /^foundation\/repository\//, `${owner} imports a higher capability: ${target}`);
          }
          if (owner === 'foundation/checks/run.ts') assert.equal(target, 'foundation/result.ts', `${owner} imports selected policy: ${target}`);
          if (owner === 'foundation/result.ts') assert.fail(`${owner} imports another source file: ${target}`);
          if (owner.startsWith('foundation/formats/')) assert.ok(target.startsWith('foundation/formats/') || target === 'foundation/result.ts', `${owner} imports host or policy: ${target}`);
          if (owner.startsWith('foundation/config/')) assert.match(target, /^foundation\/(config|formats|repository)\//, `${owner} imports a section consumer: ${target}`);
          if (owner.startsWith('foundation/okf/')) assert.ok(!target.startsWith('foundation/i18n/'), `${owner} imports i18n`);
          if (owner.startsWith('foundation/i18n/')) assert.ok(!target.startsWith('foundation/okf/'), `${owner} imports OKF`);
        }
        if (owner.startsWith('modules/')) {
          const module = owner.split('/')[1];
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
