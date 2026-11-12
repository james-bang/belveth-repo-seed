import { writeDocsConfig, writeHostConfig } from '../helpers/config.ts';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { gitBlobHash } from '../../src/foundation/workspace/git.ts';
import { readMaterials } from '../../src/foundation/adoption/materials.ts';
import { parseMarkdown, visitMarkdown } from '../../src/foundation/formats/markdown.ts';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');

test('resource adaptation preserves every literal code example', () => {
  const literals = (body: string) => {
    const values: string[] = [];
    visitMarkdown(parseMarkdown(body), node => {
      if (node.type === 'code' || node.type === 'inlineCode') values.push(node.value);
    });
    return values;
  };
  for (const [path, bytes] of readMaterials(resolve(import.meta.dirname, '../..'))) {
    if (!path.endsWith('.md')) continue;
    const sourcePath = path.startsWith('.agents/notes/')
      ? path.replace('.agents/notes/', 'modules/notes/') : path.replace('.agents/', 'foundation/');
    const source = readFileSync(resolve(import.meta.dirname, '../../assets', sourcePath), 'utf8');
    assert.deepEqual(literals(bytes.toString()), literals(source), path);
  }
});
function host(t: { after: (fn: () => void) => void }) {
  const root = mkdtempSync(join(tmpdir(), 'bv-integration-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, body: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), body); };
  const run = (...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, '--project', root, '--json', ...args], { encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  return { root, write, run };
}

test('resource relocation preserves URL suffixes, directory links and local fragments', t => {
  const { root, write } = host(t);
  write('assets/foundation/references/guide.md', '# Guide\n\n[Local](#guide) [Directory](../skills/) [Notes](../../modules/notes/README.md?view=cli#format)\n');
  write('assets/modules/notes/README.md', '# Notes\n\n[Guide](../../foundation/references/guide.md#guide)\n');
  const files = readMaterials(root);
  assert.equal(files.get('.agents/references/guide.md')!.toString(), '# Guide\n\n[Local](#guide) [Directory](../skills/) [Notes](../notes/README.md?view=cli#format)\n');
  assert.equal(files.get('.agents/notes/README.md')!.toString(), '# Notes\n\n[Guide](../references/guide.md#guide)\n');
});

test('finite check selection rejects unknown, empty and incomplete Wiki configuration', t => {
  const { root, write, run } = host(t);
  for (const checks of ['[]', '[missing]', '[wiki]']) {
    write('.agents/repo-seed-config.yml', `checks: ${checks}\n`);
    assert.equal(run('lint').code, 2);
  }
});

test('public-only seed delivers rules without Wiki configuration or OKF resources', t => {
  const { root, write, run } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [docs]\n');
  assert.equal(run('init').code, 0);
  assert.ok(existsSync(join(root, '.agents/references/documentation-standard.md')));
  assert.ok(!existsSync(join(root, '.agents/references/okf.md')));
  assert.ok(!existsSync(join(root, 'wiki')));
  assert.ok(!existsSync(join(root, '.agents/notes')));
  assert.ok(!existsSync(join(root, 'AGENTS.md')));
});

test('public document checking needs no Wiki or Git and reports unique actual files', t => {
  const { root, write, run } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [docs, docs]\n');
  writeDocsConfig(root, { include: ['README.md'], ignore: [] });
  writeDocsConfig(root, { budgets: {} });
  write('README.md', '# Host\n\nText.\n');
  const checked = run('lint');
  assert.equal(checked.code, 0);
  assert.equal(checked.result.fileCount, 1);
  assert.deepEqual(checked.result.ran, ['md-links', 'md-wrap', 'doc-budgets', 'skill-metadata']);
  assert.equal(run('lint', '.agents/repo-seed-config.yml').code, 2);
  writeDocsConfig(root, { budgets: {"README.md":-1} });
  assert.equal(run('docs', 'budgets', '--list').code, 2);
  writeDocsConfig(root, { budgets: 'invalid' });
  write('README.md', '# Host\n\n[Broken](missing.md)\n');
  const partial = run('lint');
  assert.equal(partial.code, 2);
  assert.ok(partial.result.diagnostics.some((item: {message: string}) => item.message.includes('missing.md')));
});

test('public and Wiki diagnostics use the same project-relative paths', t => {
  for (const content of ['wiki', 'docs/knowledge']) {
    const { root, write, run } = host(t);
    const file = `${content}/page.md`;
    write('.agents/repo-seed-config.yml', `checks: [docs, wiki]\ncontent:\n  dir: ${content}\npack: codebase-wiki\n`);
    writeDocsConfig(root, { include: [`${content}/**/*.md`], ignore: [] });
    writeDocsConfig(root, { budgets: {} });
    write(file, '# Page\n\n[Broken](missing.md)\n');
    const checked = run('lint');
    assert.equal(checked.code, 1);
    assert.deepEqual(checked.result.files, [file]);
    assert.ok(checked.result.diagnostics.some((item: {source: string}) => item.source === 'md-links'));
    assert.ok(checked.result.diagnostics.some((item: {code: string}) => item.code === 'frontmatter-required'));
    assert.ok(checked.result.diagnostics.every((item: {file: string}) => item.file === file), JSON.stringify(checked.result.diagnostics));
  }
});

test('local pair lint expands counterpart and sidecar without scanning unrelated pairs or writing', t => {
  const { root, write, run } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [i18n]\n');
  writeHostConfig(root, { i18n: { include: ['docs/*.md'], ignore: [], excluded: [] } });
  for (const name of ['one', 'two']) {
    const en = `# Example\n\nEnglish | [中文](${name}.zh.md)\n\nText.\n`;
    const zh = `# 示例\n\n[English](${name}.md) | 中文\n\n正文。\n`;
    write(`docs/${name}.md`, en); write(`docs/${name}.zh.md`, zh);
    write(`docs/${name}.i18n.yaml`, `${name}.md: ${gitBlobHash(Buffer.from(en))}\n${name}.zh.md: ${gitBlobHash(Buffer.from(zh))}\n`);
  }
  write('docs/two.md', '# Changed\n');
  const before = readFileSync(join(root, 'docs/one.i18n.yaml'));
  for (const path of ['docs/one.md', 'docs/one.zh.md', 'docs/one.i18n.yaml']) {
    const local = run('lint', path);
    assert.equal(local.code, 0);
    assert.deepEqual(local.result.files, ['docs/one.i18n.yaml', 'docs/one.md', 'docs/one.zh.md']);
  }
  assert.equal(run('lint', 'docs').code, 1);
  assert.deepEqual(readFileSync(join(root, 'docs/one.i18n.yaml')), before);
});

test('specialized read-only pairing works without Wiki configuration while writes require Git', t => {
  const { root, write, run } = host(t);
  writeHostConfig(root, { i18n: { include: [], ignore: [], excluded: [] } });
  assert.equal(run('i18n', 'check').code, 0);
  assert.equal(run('i18n', 'confirm', '--all').code, 2);
  assert.equal(run('i18n', 'check', '--cached').code, 2);
  assert.equal(run('notes', 'seal').code, 2);
  assert.equal(run('i18n', 'check-prompt').code, 2);
});
