import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compileAppliesTo } from '../../../src/foundation/formats/document-id.ts';
import { validateFrontmatterSource, frontmatterSchemaCompileError } from '../../../src/foundation/formats/frontmatter-schema.ts';

// Pure assertions extracted from frontmatter-lint-http.test.ts at d167c025 (GPL-3.0-or-later).
const docSchema = { $schema: 'http://json-schema.org/draft-07/schema#', type: 'object', required: ['owner', 'status'], properties: { owner: { type: 'string' }, status: { enum: ['draft', 'review', 'published'] } } };
function validate(text: string, schema: Record<string, unknown>) { return validateFrontmatterSource(text, [{ file: 'doc.schema.json', schema }]); }
test('a matching doc reports the worked-example diagnostics', () => {
  const found = validate(['---', 'status: shipped', '---', '', '# Guide'].join('\n'), docSchema);
  const required = found.find(d => d.code === 'required')!; const enumeration = found.find(d => d.code === 'enum')!;
  assert.equal(required.source, 'frontmatter'); assert.match(required.message, /"owner"/); assert.equal(required.range.start.line, 0);
  assert.match(enumeration.message, /draft, review, published/); assert.equal(enumeration.range.start.line, 1); assert.equal(enumeration.severity, 'warning');
  assert.equal(required.frontmatterScope, 'missing'); assert.equal(required.frontmatterProperty, 'owner');
});
test('a 2020-12 schema validates, including $defs/$ref and prefixItems', () => {
  const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema', type: 'object', $defs: { Status: { enum: ['draft', 'review', 'published'] } }, required: ['owner', 'status'], properties: { owner: { type: 'string' }, status: { $ref: '#/$defs/Status' }, pair: { type: 'array', prefixItems: [{ type: 'string' }, { type: 'number' }] } } };
  assert.equal(frontmatterSchemaCompileError(schema), null);
  const found = validate(['---', 'owner: serafin', 'status: shipped', 'pair:', '  - ok', '  - nope', '---', '', '# Spec'].join('\n'), schema);
  const enumeration = found.find(d => d.code === 'enum')!; const tuple = found.find(d => d.code === 'type')!;
  assert.match(enumeration.message, /draft, review, published/); assert.equal(enumeration.range.start.line, 2);
  assert.match(tuple.message, /"pair.1"/); assert.equal(tuple.range.start.line, 3);
});
test('a 2019-09 schema validates, including $defs/$ref and dependentRequired', () => {
  const schema = { $schema: 'https://json-schema.org/draft/2019-09/schema', type: 'object', $defs: { Slug: { type: 'string', pattern: '^[a-z-]+$' } }, required: ['slug'], properties: { slug: { $ref: '#/$defs/Slug' } }, dependentRequired: { slug: ['owner'] } };
  assert.equal(frontmatterSchemaCompileError(schema), null);
  const found = validate(['---', 'slug: Bad Slug', '---', '', '# Note'].join('\n'), schema);
  assert.deepEqual(found.map(d => d.code).sort(), ['dependentRequired', 'pattern']);
  assert.equal(found.find(d => d.code === 'pattern')?.range.start.line, 1);
});
test('draft-06, default draft-07, internal refs and stacked schemas', () => {
  for (const dialect of [undefined, 'http://json-schema.org/draft-06/schema#']) {
    const schema = { ...(dialect ? { $schema: dialect } : {}), definitions: { Name: { type: 'string' } }, properties: { owner: { $ref: '#/definitions/Name' } } };
    assert.equal(frontmatterSchemaCompileError(schema), null);
    assert.equal(validate('---\nowner: 42\n---\n', schema)[0]?.code, 'type');
    assert.deepEqual(validate('---\nowner: person\n---\n', schema), []);
  }
  const found = validateFrontmatterSource('---\n{}\n---\n', [{ file: 'a.json', schema: { required: ['a'] } }, { file: 'b.json', schema: { required: ['b'] } }]);
  assert.deepEqual(found.map(d => d.frontmatterProperty).sort(), ['a', 'b']);
  for (const schema of [{ $schema: 'unknown' }, { $ref: 'https://example.invalid/schema' }, { $ref: 'other.json' }]) assert.ok(frontmatterSchemaCompileError(schema));
});

test('extensionless matching includes normalized paths and excludes reserved names', () => {
  const scope = compileAppliesTo(['docs/**', '!**/{index,log}']);
  for (const name of ['docs/a.md', './docs/a.MD', 'docs\\sub\\a.md']) assert.equal(scope.matches(name), true, name);
  for (const name of ['docs/index.md', 'docs/sub/log.md', 'other/a.md', '', undefined]) assert.equal(scope.matches(name), false, name);
  assert.equal(compileAppliesTo(['!**/log']).matches('a.md'), true);
  assert.equal(compileAppliesTo('docs/*').matches('docs/sub/a.md'), false);
  assert.equal(compileAppliesTo('docs/[').invalidPatterns.length, 1);
  for (const glob of ['docs/', '/docs/**', '**/*.md']) assert.equal(compileAppliesTo(glob).suspiciousPatterns.length, 1);
});
