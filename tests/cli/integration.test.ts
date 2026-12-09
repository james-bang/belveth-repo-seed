import { writeDocsConfig, writeHostConfig } from '../helpers/config.ts';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { gitBlobHash } from '../../modules/workspace/src/git.ts';
import { readMaterials } from '../../cli/delivery.ts';
import { parseMarkdown, visitMarkdown } from '../../modules/formats/src/markdown.ts';

const cli = resolve(import.meta.dirname, '../../dist/cli.js');
const hostEnv = { ...process.env, DSH_ARCHIVE_BASE_REF: 'HEAD' };

for (const capabilities of [[], ['notes'], ['i18n'], ['notes', 'i18n']]) {
  test(`host lint needs only selected capability references: ${capabilities.join(', ') || 'docs'}`, t => {
    const { root: workspace, write } = host(t);
    const root = join(workspace, 'host'), tool = join(workspace, 'tool');
    mkdirSync(tool);
    const manifest = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../package.json'), 'utf8'));
    for (const path of globSync([...manifest.files.map((path: string) => path.replace(/\/\*\*$/, '')), 'package.json'], { cwd: resolve(import.meta.dirname, '../..') })) cpSync(resolve(import.meta.dirname, '../..', path), join(tool, path), { recursive: true });
    symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(tool, 'node_modules'), 'dir');
    const defaults = parse(readFileSync(join(tool, 'modules/adoption/assets/repo-seed-config.yml'), 'utf8'));
    writeHostConfig(root, { checks: ['docs', ...capabilities], docs: defaults.docs, ...(capabilities.includes('i18n') ? { i18n: defaults.i18n } : {}) });
    write('host/AGENTS.md', '# Host rules\n\nUse selected capabilities.\n');
    for (const args of [['init', '--quiet'], ['add', '.'], ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'Baseline']]) {
      const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
    }
    for (const [capability, skill] of [['notes', 'seed-notes-archive'], ['i18n', 'seed-translate-docs']] as const) {
      if (capabilities.includes(capability)) continue;
      for (const path of [`references/${capability}`, `skills/${skill}`]) rmSync(join(tool, 'modules', capability, 'assets', path), { recursive: true });
    }
    const run = (...args: string[]) => {
      const result = spawnSync(process.execPath, [join(tool, 'dist/cli.js'), '--project', root, '--json', ...args], { env: hostEnv, encoding: 'utf8' });
      assert.ifError(result.error);
      return { code: result.status, result: JSON.parse(result.stdout) };
    };
    const initialized = run('init');
    assert.equal(initialized.code, 0, JSON.stringify(initialized.result));
    const checked = run('lint');
    assert.equal(checked.code, 0, JSON.stringify(checked.result));
    write('host/AGENTS.md', '# Host rules\n\n[Broken](missing-host-rule.md)\n');
    const broken = run('lint');
    assert.equal(broken.code, 1);
    assert.ok(broken.result.diagnostics.some((d: { file: string; code: string }) => d.file === 'AGENTS.md' && d.code === 'target'));
    write('host/AGENTS.md', '# Host rules\n\nUse selected capabilities.\n');
    for (const capability of capabilities) {
      const name = capability === 'notes' ? 'README.md' : 'maintenance.md';
      const path = join(root, '.agents/references', capability, name), bytes = readFileSync(path);
      rmSync(path);
      const missing = run('lint');
      assert.equal(missing.code, 1);
      assert.ok(missing.result.diagnostics.some((d: { source: string; code: string; message: string }) => d.source === 'md-links' && d.code === 'target' && d.message.includes(name)));
      writeFileSync(path, bytes);
    }
  });
}

test('conditional material sections preserve code and active reference-style navigation', t => {
  const { root, write } = host(t);
  mkdirSync(join(root, 'modules/writing/assets/skills'), { recursive: true });
  const literal = '<!-- repo-seed:if notes -->\n[Literal](missing.md)\n<!-- repo-seed:endif -->';
  const indented = literal.split('\n').map(line => '    ' + line).join('\n');
  const source = '# Guide\n\n<!-- repo-seed:if i18n -->\n[Bilingual][rules]\n\n[rules]: ../../../i18n/assets/references/i18n/rules.md?view=host#contract\n<!-- repo-seed:endif -->\n\n```md\n' + literal + '\n```\n\n' + indented + '\n\nInline `<!-- repo-seed:if i18n -->`.\n';
  write('modules/writing/assets/references/guide.md', source);
  write('modules/i18n/assets/references/i18n/rules.md', '# Contract\n');
  const inactive = readMaterials(root, ['docs']).get('.agents/references/guide.md')!.toString();
  assert.ok(!inactive.includes('[Bilingual]'));
  assert.ok(!inactive.includes('[rules]:'));
  assert.ok(inactive.includes(literal));
  assert.ok(inactive.includes(indented));
  assert.ok(inactive.includes('Inline `<!-- repo-seed:if i18n -->`.'));
  mkdirSync(join(root, 'modules/i18n/assets/skills/seed-translate-docs'), { recursive: true });
  const active = readMaterials(root, ['docs', 'i18n']).get('.agents/references/guide.md')!.toString();
  assert.ok(active.includes('[Bilingual][rules]'));
  assert.ok(active.includes('[rules]: i18n/rules.md?view=host#contract'));
  assert.ok(active.includes(literal));
  assert.ok(active.includes(indented));
  assert.ok(!active.includes('\n<!-- repo-seed:if i18n -->\n'));
  write('modules/writing/assets/references/guide.md', '# Guide\n\n[Ungated](../../../i18n/assets/references/i18n/rules.md)\n');
  assert.throws(() => readMaterials(root, ['docs']), /link to unselected capability.*capability section/);
});

for (const [body, error] of [
  ['<!-- repo-seed:endif -->\n', /no opening marker/],
  ['<!-- repo-seed:if i18n -->\n', /missing its closing marker/],
  ['<!-- repo-seed:if typo -->\n', /unsupported capability marker/],
  ['<!-- repo-seed:if notes -->\n\n<!-- repo-seed:if i18n -->\n', /nested capability sections/],
  ['Text <!-- repo-seed:if i18n -->\n', /standalone, unindented lines/],
  [' <!-- repo-seed:if i18n -->\n\nOptional instructions.\n\n <!-- repo-seed:endif -->\n', /standalone, unindented lines/],
  ['   <!-- repo-seed:if i18n -->\n\nOptional instructions.\n\n   <!-- repo-seed:endif -->\n', /standalone, unindented lines/],
] as const) {
  test(`malformed material condition fails before delivery: ${error.source}`, t => {
    const { root, write } = host(t);
      mkdirSync(join(root, 'modules/writing/assets/skills'), { recursive: true });
    write('modules/writing/assets/references/guide.md', body);
    assert.throws(() => readMaterials(root, ['docs']), error);
  });
}

for (const [selected, unselected, skill] of [
  ['notes', 'i18n', 'seed-translate-docs'],
  ['i18n', 'notes', 'seed-notes-archive'],
] as const) {
  test(`unselected ${unselected} resource trees cannot block ${selected} adoption`, t => {
    const { root, gitBaseline } = host(t);
    gitBaseline();
    const tool = join(root, 'tool');
    mkdirSync(tool);
    for (const directory of ['dist', 'modules/adoption/assets', 'modules/okf/assets', 'modules/writing/assets', 'modules/notes/assets', 'modules/i18n/assets']) cpSync(resolve(import.meta.dirname, '../..', directory), join(tool, directory), { recursive: true });
    cpSync(resolve(import.meta.dirname, '../../package.json'), join(tool, 'package.json'));
    symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(tool, 'node_modules'), 'dir');
    writeHostConfig(root, { checks: [selected], ...(selected === 'i18n' ? { i18n: parse(readFileSync(join(tool, 'modules/adoption/assets/repo-seed-config.yml'), 'utf8')).i18n } : {}) });
    const run = (...args: string[]) => {
      const result = spawnSync(process.execPath, [join(tool, 'dist/cli.js'), '--project', root, '--json', 'init', ...args], { env: hostEnv, encoding: 'utf8' });
      assert.ifError(result.error);
      return { code: result.status, result: JSON.parse(result.stdout) };
    };
    assert.equal(run('--dry-run').code, 0);
    const targets = [`references/${unselected}`, `skills/${skill}`];
    for (const target of targets) {
      const directory = join(tool, 'modules', unselected, 'assets', target);
      for (const nested of [false, true]) {
        const path = nested ? join(directory, 'broken-resource.md') : directory;
        const backup = join(tool, 'withheld-resource');
        if (!nested) renameSync(directory, backup);
        symlinkSync('missing-resource', path, nested ? 'file' : 'dir');
        const ignored = run('--dry-run');
        assert.equal(ignored.code, 0, JSON.stringify(ignored.result));
        writeHostConfig(root, { checks: ['notes', 'i18n'] });
        const required = run();
        assert.equal(required.code, 2, JSON.stringify(required.result));
        assert.match(JSON.stringify(required.result), /Pack symlinks are not supported/);
        assert.ok(!existsSync(join(root, '.agents/references')), 'a selected resource failure must precede host writes');
        writeHostConfig(root, { checks: [selected] });
        rmSync(path);
        if (!nested) renameSync(backup, directory);
      }
    }
    for (const target of targets) symlinkSync('missing-resource', join(tool, 'modules', unselected, 'assets', target, 'broken-resource.md'), 'file');
    const initialized = run();
    assert.equal(initialized.code, 0, JSON.stringify(initialized.result));
    assert.ok(existsSync(join(root, '.agents/references', selected)));
    assert.ok(!existsSync(join(root, '.agents/references', unselected)));
    assert.ok(!existsSync(join(root, '.agents/skills', skill)));
  });
}

test('selected Notes material ancestors cannot import files outside the package', t => {
  const { root, write } = host(t);
  const pkg = join(root, 'package');
  cpSync(resolve('modules/writing/assets'), join(pkg, 'modules/writing/assets'), { recursive: true });
  cpSync(resolve('modules/notes/assets/skills'), join(pkg, 'modules/notes/assets/skills'), { recursive: true });
  write('external/notes/outside.txt', 'outside');
  symlinkSync(join(root, 'external'), join(pkg, 'modules/notes/assets/references'));
  assert.ok(readMaterials(pkg, ['docs']).size > 0);
  assert.throws(() => readMaterials(pkg, ['notes']), /Symlink is not supported/);
});

test('resource adaptation preserves every literal code example', () => {
  const literals = (body: string) => {
    const values: string[] = [];
    visitMarkdown(parseMarkdown(body), node => {
      if (node.type === 'code' || node.type === 'inlineCode') values.push(node.value);
    });
    return values;
  };
  const sources = new Map<string, string>();
  for (const [path, bytes] of readMaterials(resolve(import.meta.dirname, '../..'), ['docs', 'notes', 'i18n'], sources)) {
    if (!path.endsWith('.md')) continue;
    const source = readFileSync(sources.get(path)!, 'utf8');
    assert.deepEqual(literals(bytes.toString()), literals(source), path);
  }
});
function host(t: { after: (fn: () => void) => void }) {
  const root = mkdtempSync(join(tmpdir(), 'bv-integration-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (path: string, body: string) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), body); };
  const run = (...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, '--project', root, '--json', ...args], { env: hostEnv, encoding: 'utf8' });
    assert.ifError(result.error);
    return { code: result.status, result: JSON.parse(result.stdout) };
  };
  const gitBaseline = () => {
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    execFileSync('git', ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--allow-empty', '--quiet', '-m', 'Baseline'], { cwd: root });
  };
  return { root, write, run, gitBaseline };
}

test('resource relocation preserves URL suffixes, directory links and local fragments', t => {
  const { root, write } = host(t);
  write('modules/writing/assets/skills/example/SKILL.md', '# Example\n');
  write('modules/writing/assets/references/guide.md', '# Guide\n\n[Local](#guide) [Directory](../skills/) [Notes](../../../notes/assets/references/notes/README.md?view=cli#format) [Config](../../../adoption/assets/repo-seed-config.yml)\n');
  mkdirSync(join(root, 'modules/notes/assets/skills/seed-notes-archive'), { recursive: true });
  write('modules/notes/assets/references/notes/README.md', '# Notes\n\n[Guide](../../../../writing/assets/references/guide.md#guide)\n');
  const files = readMaterials(root, ['docs', 'notes']);
  assert.equal(files.get('.agents/references/guide.md')!.toString(), '# Guide\n\n[Local](#guide) [Directory](../skills/) [Notes](notes/README.md?view=cli#format) [Config](../repo-seed-config.yml)\n');
  assert.equal(files.get('.agents/references/notes/README.md')!.toString(), '# Notes\n\n[Guide](../guide.md#guide)\n');
});

test('resource relocation rejects links to files supplied only by the installed package', t => {
  const { root, write } = host(t);
  write('modules/writing/assets/skills/example/SKILL.md', '# Example\n');
  write('modules/writing/assets/references/guide.md', '# Guide\n\n[Reference](../../../../internal.md)\n');
  write('internal.md', '# Package source\n');
  assert.throws(() => readMaterials(root, ['docs']), /guide\.md: link .*internal\.md.*must target a delivered file or a project-owned entry/);
});

test('finite check selection rejects unknown, empty and incomplete Wiki configuration', t => {
  const { root, write, run } = host(t);
  for (const checks of ['[]', '[missing]', '[wiki]']) {
    write('.agents/repo-seed-config.yml', `checks: ${checks}\n`);
    assert.equal(run('lint').code, 2);
  }
});

test('documentation-only seed delivers rules without Wiki configuration or OKF resources', t => {
  const { root, run } = host(t);
  assert.equal(run('init', '--checks', 'docs').code, 0);
  assert.ok(existsSync(join(root, '.agents/references/documentation-standard.md')));
  assert.ok(!existsSync(join(root, '.agents/references/okf.md')));
  assert.ok(!existsSync(join(root, 'wiki')));
  assert.ok(!existsSync(join(root, '.agents/notes')));
  assert.match(readFileSync(join(root, 'AGENTS.md'), 'utf8'), /seed-maintain-docs\/SKILL\.md/);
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

test('Notes init creates reading entries and preserves existing archive state', t => {
  const { root, write, run, gitBaseline } = host(t);
  gitBaseline();
  write('.agents/repo-seed-config.yml', 'checks: [notes]\n');
  assert.equal(run('init').code, 0);
  assert.ok(existsSync(join(root, '.agents/references/notes/README.md')));
  assert.ok(!existsSync(join(root, '.agents/notes/README.md')));
  assert.match(readFileSync(join(root, '.agents/notes/AGENTS.md'), 'utf8'), /references\/notes\/README.md/);
  const manifest = '.agents/notes/archived/manifest.json';
  write(manifest, '{"version":1,"files":{"architecture/retained.md":"retained-seal"}}\n');
  const before = readFileSync(join(root, manifest));
  assert.equal(run('init').code, 0);
  assert.deepEqual(readFileSync(join(root, manifest)), before);
});

test('Notes init rejects a missing manifest in an existing tree before writing resources', t => {
  const { root, write, run, gitBaseline } = host(t);
  gitBaseline();
  write('.agents/repo-seed-config.yml', 'checks: [notes]\n');
  write('.agents/notes/archived/architecture/retained.md', '# Retained history\n');
  const result = run('init');
  assert.equal(result.code, 2);
  assert.match(JSON.stringify(result.result), /restore and verify/);
  assert.ok(!existsSync(join(root, '.agents/references')));
  assert.ok(!existsSync(join(root, '.agents/notes/archived/manifest.json')));
  assert.equal(readFileSync(join(root, '.agents/notes/archived/architecture/retained.md'), 'utf8'), '# Retained history\n');
});

test('Notes init rejects removal of a committed tree even when its working directory is gone', t => {
  const { root, write, run } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [notes]\n');
  write('.agents/notes/archived/manifest.json', '{"version":1,"files":{}}\n');
  for (const args of [['init', '--quiet'], ['add', '.'], ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'Existing Notes']]) {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
  rmSync(join(root, '.agents/notes'), { recursive: true });
  const result = run('init');
  assert.equal(result.code, 2);
  assert.match(JSON.stringify(result.result), /restore and verify/);
  assert.ok(!existsSync(join(root, '.agents/notes')));
});

test('shared read aliases do not allow initialization writes or linked configuration', t => {
  const { root, write, run } = host(t);
  write('.agents/repo-seed-config.yml', 'checks: [docs]\n');
  writeDocsConfig(root, { include: ['AGENTS.md'], ignore: [], budgets: {} });
  mkdirSync(join(root, 'shared'));
  symlinkSync('../shared', join(root, '.agents/references'), 'dir');
  const init = run('init');
  assert.equal(init.code, 2);
  assert.match(JSON.stringify(init.result), /Symlink is not supported/);
  assert.deepEqual(readdirSync(join(root, 'shared')), []);
  renameSync(join(root, '.agents/repo-seed-config.yml'), join(root, 'actual-config.yml'));
  symlinkSync('../actual-config.yml', join(root, '.agents/repo-seed-config.yml'));
  const lint = run('lint');
  assert.equal(lint.code, 2);
  assert.match(JSON.stringify(lint.result), /Symlink is not supported/);
});

for (const capabilities of [[], ['notes'], ['i18n'], ['notes', 'i18n']]) {
  test(`adoption copies only selected resources: docs + ${capabilities.join(', ') || 'none'}`, t => {
    const { root, write, run } = host(t);
    const defaults = parse(readFileSync(resolve(import.meta.dirname, '../../modules/adoption/assets/repo-seed-config.yml'), 'utf8'));
    writeHostConfig(root, { checks: ['docs', ...capabilities], docs: defaults.docs, ...(capabilities.includes('i18n') ? { i18n: defaults.i18n } : {}) });
    write('AGENTS.md', '# Host rules\n\nUse selected resources.\n');
    for (const args of [['init', '--quiet'], ['add', '.'], ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '--quiet', '-m', 'Baseline']]) {
      const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
    }
    const initialized = run('init');
    assert.equal(initialized.code, 0, JSON.stringify(initialized.result));
    for (const [capability, paths] of [
      ['notes', ['references/notes', 'skills/seed-notes-archive', 'notes']],
      ['i18n', ['references/i18n', 'skills/seed-translate-docs']],
    ] as const) {
      for (const path of paths) assert.equal(existsSync(join(root, '.agents', path)), capabilities.includes(capability), path);
    }
    assert.ok(existsSync(join(root, '.agents/references/documentation-standard.md')));
    assert.ok(existsSync(join(root, '.agents/skills/seed-maintain-docs/SKILL.md')));
    const linted = run('lint');
    assert.equal(linted.code, 0, JSON.stringify(linted.result));
    if (capabilities.includes('i18n')) {
      assert.equal(run('i18n', 'check-prompt').code, 0);
      for (const path of ['terminology.md', 'translation-prompt.md']) {
        const file = join(root, '.agents/references/i18n', path);
        const before = readFileSync(file);
        rmSync(file);
        const checked = run('i18n', 'check-prompt');
        assert.equal(checked.code, 2, JSON.stringify(checked.result));
        assert.ok(JSON.stringify(checked.result).includes(path), JSON.stringify(checked.result));
        writeFileSync(file, before);
      }
    }
  });
}

test('Notes instructions share the same bytes across language selections apart from archive pairing guidance', () => {
  const pkg = resolve(import.meta.dirname, '../..');
  const single = readMaterials(pkg, ['notes']);
  const bilingual = readMaterials(pkg, ['notes', 'i18n']);
  const notes = [...single.keys()].filter(path => path.startsWith('.agents/references/notes/') || path.startsWith('.agents/skills/seed-notes-archive/'));
  assert.ok(notes.length >= 6);
  for (const path of notes) {
    if (path !== '.agents/references/notes/archiving.md') assert.deepEqual(single.get(path), bilingual.get(path), path);
  }
});
