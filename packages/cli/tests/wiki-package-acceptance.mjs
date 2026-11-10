import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, realpathSync, lstatSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, resolve, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';

const pkg = resolve(import.meta.dirname, '..');
const artifacts = join(pkg, '.artifacts');
mkdirSync(artifacts, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), 'bv-install-'));
const report = { status: 'failed', node: process.version, platform: process.platform, at: new Date().toISOString(), checks: [], failures: [] };
let log = '';
function command(bin, args, cwd) {
  const result = spawnSync(bin, args, { cwd, encoding: 'utf8', timeout: 180_000, maxBuffer: 10 * 1024 * 1024 });
  log += `$ ${bin} ${args.join(' ')}\n${result.stdout ?? ''}${result.stderr ?? ''}\n`;
  if (result.error) throw result.error;
  assert.equal(result.status, 0, `${bin} failed: ${result.stdout}${result.stderr}`);
  return result.stdout;
}
function files(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => relative(root, join(e.parentPath, e.name))).sort();
}
function snapshot(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true }).map(e => {
    const path = join(e.parentPath, e.name);
    return [relative(root, path), e.isDirectory() ? null : readFileSync(path).toString('base64')];
  }).sort(([a], [b]) => a.localeCompare(b));
}
function put(root, file, body) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, body);
}
function checkResourceLinks(root, resources) {
  const parser = unified().use(remarkParse).use(remarkFrontmatter, ['yaml']).use(remarkGfm);
  const documents = new Map();
  for (const file of resources.filter(file => file.endsWith('.md'))) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.ok(source.trim(), `${file}: empty Markdown resource`);
    assert.doesNotMatch(source, /\uFFFD/, `${file}: invalid UTF-8`);
    assert.doesNotMatch(source, /SKILL\.md|(?:\.agents|assets)\/skills\/(?:okf|codebase-wiki)\b|references\/generate-and-refresh\.md|\$(?:okf|codebase-wiki)\b/, `${file}: obsolete Skill reference`);
    const tree = parser.parse(source);
    const anchors = new Set();
    visit(tree, 'heading', node => {
      const base = toString(node).toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-');
      let anchor = base;
      for (let suffix = 1; anchors.has(anchor); suffix++) anchor = `${base}-${suffix}`;
      anchors.add(anchor);
    });
    visit(tree, 'html', node => {
      const html = node.value.replace(/<!--[\s\S]*?-->/g, '');
      for (const match of html.matchAll(/<a\s+id=["']([^"']+)["']/g)) anchors.add(match[1]);
    });
    documents.set(resolve(root, file), { tree, anchors });
  }
  let checked = 0;
  for (const [file, { tree }] of documents) {
    visit(tree, node => {
      if (!['link', 'image', 'definition'].includes(node.type)) return;
      const url = node.url;
      if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('//')) return;
      const location = `${relative(root, file)}:${node.position.start.line}: ${url}`;
      const path = decodeURIComponent(url.split(/[?#]/, 1)[0]);
      assert.equal(isAbsolute(path), false, `${location}: resource links must be relative`);
      const target = path ? resolve(dirname(file), path) : file;
      const local = relative(root, target);
      assert.ok(local !== '..' && !local.startsWith('../'), `${location}: target escapes the project`);
      assert.ok(existsSync(target), `${location}: missing target`);
      if (file !== join(root, '.agents/config/SCHEMA.md')) {
        assert.notEqual(target, join(root, '.agents/config/SCHEMA.md'), `${location}: locate the public contract from the project root, not a fixed relative path`);
      }
      const hash = url.indexOf('#');
      if (hash !== -1 && target.endsWith('.md')) {
        const fragment = decodeURIComponent(url.slice(hash + 1));
        assert.ok(documents.get(target)?.anchors.has(fragment), `${location}: missing anchor`);
      }
      checked++;
    });
  }
  assert.ok(checked > 0, 'Static contracts must provide actual navigation links');
  return checked;
}
try {
  const packed = JSON.parse(command('npm', ['pack', '--json', '--pack-destination', temp], pkg))[0];
  const tarball = join(temp, packed.filename);
  report.tarballSha256 = createHash('sha256').update(readFileSync(tarball)).digest('hex');
  const install = join(temp, 'tools'); mkdirSync(install);
  writeFileSync(join(install, 'package.json'), '{"private":true}\n');
  command('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', install, tarball], temp);
  const installed = join(install, 'node_modules/@belveth/cli');
  assert.equal(lstatSync(installed).isSymbolicLink(), false);
  for (const entry of readdirSync(join(install, 'node_modules'), { recursive: true, withFileTypes: true })) {
    if (!entry.isSymbolicLink()) continue;
    const target = realpathSync(join(entry.parentPath, entry.name));
    assert.ok(target.startsWith(`${install}/`), `Dependency escapes installation: ${target}`);
  }
  assert.deepEqual(files(join(installed, 'assets')), files(join(pkg, 'assets')));
  for (const file of files(join(pkg, 'assets'))) assert.deepEqual(readFileSync(join(installed, 'assets', file)), readFileSync(join(pkg, 'assets', file)), file);
  assert.equal(existsSync(join(installed, 'assets/skills')), false);
  assert.equal(existsSync(join(installed, 'assets/.agents/skills/codebase-wiki')), false);
  assert.equal(existsSync(join(installed, 'assets/.agents/skills/okf')), false);
  report.checks.push('real tarball and dependencies installed without workspace links; all asset paths and bytes match');
  const bv = join(install, 'node_modules/.bin/bv');
  function run(root, ...args) {
    const out = spawnSync(bv, ['--project', root, '--json', ...args], { cwd: temp, encoding: 'utf8', timeout: 30_000 });
    if (out.error) throw out.error;
    assert.equal(out.stderr, '');
    log += `$ bv --project ${relative(temp, root)} ${args.join(' ')}\n${out.stdout}\n`;
    return { code: out.status, result: JSON.parse(out.stdout) };
  }
  const host = join(temp, 'host'); mkdirSync(host);
  const pack = join(installed, 'assets/packs/codebase-wiki');
  const packFiles = files(pack);
  const requiredRules = ['.belveth/entrance-snippet.md', '.belveth/SCHEMA.md', '.belveth/generate.md', '.belveth/refresh.md', ...['architecture', 'modules', 'flows', 'concepts', 'guides'].map(dir => `${dir}/.belveth/SCHEMA.md`)];
  for (const file of requiredRules) assert.ok(packFiles.includes(file), `Missing Pack contract: ${file}`);
  const entranceFile = '.belveth/entrance-snippet.md';
  const entranceTree = unified().use(remarkParse).parse(readFileSync(join(pack, entranceFile), 'utf8'));
  const blocks = entranceTree.children.filter(node => node.type === 'code' && node.lang === 'markdown');
  assert.equal(blocks.length, 1, 'Entrance instructions must identify one Markdown block to merge');
  for (const readme of ['README.md', 'README.zh.md']) {
    const tree = unified().use(remarkParse).parse(readFileSync(join(installed, readme), 'utf8'));
    const links = [];
    visit(tree, 'link', node => links.push(node.url));
    assert.ok(links.includes(`assets/packs/codebase-wiki/${entranceFile}`), `${readme}: missing Pack entrance route`);
  }
  for (const contentDir of ['wiki', 'knowledge', 'docs/knowledge']) {
    const root = contentDir === 'wiki' ? host : join(temp, contentDir.replaceAll('/', '-'));
    mkdirSync(root, { recursive: true });
    put(root, '.agents/config/config.yml', `content:\n  dir: ${contentDir}\npack: codebase-wiki\n`);
    const initial = snapshot(root);
    const preview = run(root, 'seed', '--pack', 'codebase-wiki', '--dry-run');
    assert.equal(preview.code, 0); assert.deepEqual(snapshot(root), initial);
    const seeded = run(root, 'seed', '--pack', 'codebase-wiki'); assert.equal(seeded.code, 0);
    const resources = ['.agents/config/SCHEMA.md', ...packFiles.map(file => join(contentDir, file))];
    const entryFiles = ['.agents/README.md', '.agents/README.zh.md', '.agents/README.i18n.yaml'];
    const expected = ['.agents/config/config.yml', ...entryFiles, ...resources].sort();
    assert.deepEqual(files(root), expected);
    assert.deepEqual(seeded.result.entries.map(e => e.path).sort(), expected);
    assert.ok(seeded.result.entries.every(e => e.kind === 'file' && e.action === (e.path === '.agents/config/config.yml' ? 'preserve' : 'created')));
    assert.equal(existsSync(join(root, '.belveth')), false);
    assert.equal(existsSync(join(root, '.agents/skills')), false);
    assert.equal(existsSync(join(root, '.agents/notes')), false);
    for (const file of entryFiles.filter(file => file.endsWith('.md'))) assert.deepEqual(readFileSync(join(root, file)), readFileSync(join(installed, 'assets', file)));
    const entryRecord = readFileSync(join(root, '.agents/README.i18n.yaml'), 'utf8');
    assert.ok(entryRecord.includes('#   bv i18n confirm .agents/README.md'));
    for (const name of ['README.md', 'README.zh.md']) {
      const body = readFileSync(join(root, '.agents', name));
      const hash = createHash('sha1').update(`blob ${body.length}\0`).update(body).digest('hex');
      assert.ok(entryRecord.includes(`${name}: ${hash}`));
    }
    assert.equal(existsSync(join(root, 'AGENTS.md')), false);
    assert.deepEqual(readFileSync(join(root, '.agents/config/SCHEMA.md')), readFileSync(join(installed, 'assets/common/SCHEMA.md')));
    for (const file of packFiles) assert.deepEqual(readFileSync(join(root, contentDir, file)), readFileSync(join(pack, file)), file);
    const links = checkResourceLinks(root, [...resources, ...entryFiles]);
    const clean = run(root, 'lint'); assert.equal(clean.code, 0); assert.equal(clean.result.fileCount, 2);
    report.checks.push(`${contentDir}: exact common and Pack paths/bytes, no Skills or root instructions, dry-run unchanged, ${links} local resource links/anchors resolve, hidden rules excluded from lint`);
    const hostRules = '# Host instructions\n\nKeep project-specific rules.\n';
    const merged = `${hostRules}\n${blocks[0].value.replaceAll('wiki/', `${contentDir}/`)}\n`;
    put(root, 'AGENTS.md', merged);
    const destinations = [];
    visit(unified().use(remarkParse).parse(merged), 'link', node => {
      destinations.push(node.url);
      assert.ok(existsSync(resolve(root, node.url)), `Merged entrance target missing: ${node.url}`);
    });
    assert.deepEqual(destinations, ['.agents/README.md', `${contentDir}/OVERVIEW.md`, `${contentDir}/.belveth/SCHEMA.md`]);
    assert.equal(run(root, 'seed').code, 0);
    assert.equal(readFileSync(join(root, 'AGENTS.md'), 'utf8'), merged);
    report.checks.push(`${contentDir}: README routes to installed entrance; manually rebased lookup and maintenance links resolve; reseed preserves merged host instructions`);
  }
  for (const [file, body] of [
    ['wiki/OVERVIEW.md', '# User edited\n'],
    ['.agents/config/SCHEMA.md', '# User public contract\n'],
    ['wiki/.belveth/SCHEMA.md', '# User Pack contract\n'],
    ['wiki/.belveth/entrance-snippet.md', '# User entrance instructions\n'],
    ['wiki/.belveth/generate.md', '# User generation method\n'],
    ['wiki/.belveth/refresh.md', '# User refresh method\n'],
    ['wiki/modules/.belveth/SCHEMA.md', '# User module rules\n'],
    ['wiki/modules/.belveth/frontmatter.yml', 'description: User directory description\n'],
    ['wiki/modules/.belveth/templates/module-page.md', '# User template\n'],
    ['.agents/skills/codebase-wiki/SKILL.md', 'User Wiki method\n'],
    ['.agents/skills/codebase-wiki/references/generate-and-refresh.md', 'User custom flow\n'],
    ['.agents/skills/okf/SKILL.md', 'User OKF method\n'],
    ['AGENTS.md', '# User root instructions\n'],
  ]) put(host, file, body);
  const before = snapshot(host);
  assert.equal(run(host, 'seed', '--dry-run').code, 0); assert.deepEqual(snapshot(host), before);
  const repeated = run(host, 'seed'); assert.equal(repeated.code, 0);
  assert.ok(repeated.result.entries.every(e => e.kind === 'file' && e.action === 'preserve'));
  assert.deepEqual(snapshot(host), before);
  assert.equal(run(host, 'seed', '--skills-dir', 'custom-skills').code, 2);
  assert.deepEqual(snapshot(host), before);
  report.checks.push('repeat seed and dry-run preserve edited knowledge, contracts, entrance snippet, workflows, templates, old Skills and root AGENTS; --skills-dir is rejected');
  const bad = run(host, 'lint'); assert.equal(bad.code, 1);
  assert.equal(bad.result.fileCount, 2);
  assert.ok(bad.result.diagnostics.some(d => d.code === 'frontmatter-required' && d.file === 'OVERVIEW.md'));
  writeFileSync(join(host, '.agents/config/config.yml'), 'content: [\n');
  const failed = run(host, 'lint'); assert.equal(failed.code, 2); assert.equal(failed.result.status, 'failed'); assert.ok(failed.result.failures.length);
  report.checks.push('lint positive, negative and configuration failure exit 0/1/2');
  const invalid = join(temp, 'invalid'); mkdirSync(invalid);
  for (const contentDir of ['.', './', 'wiki/..', 'docs/knowledge/../..', invalid]) {
    put(invalid, '.agents/config/config.yml', `content:\n  dir: ${JSON.stringify(contentDir)}\npack: codebase-wiki\n`);
    const before = snapshot(invalid);
    for (const args of [['seed', '--dry-run'], ['seed'], ['lint']]) {
      const rejected = run(invalid, ...args);
      assert.equal(rejected.code, 2, contentDir);
      assert.equal(rejected.result.status, 'failed');
      assert.match(rejected.result.failures[0].message, /content\.dir.*(?:subdirectory|project root)/i);
      assert.deepEqual(snapshot(invalid), before);
    }
  }
  report.checks.push('literal, normalized and absolute project-root content.dir values fail without writes');
  report.status = 'passed';
} catch (error) {
  report.failures.push(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  writeFileSync(join(artifacts, 'package-acceptance.log'), log);
  writeFileSync(join(artifacts, 'package-acceptance.json'), JSON.stringify(report, null, 2) + '\n');
  rmSync(temp, { recursive: true, force: true });
}
console.log(JSON.stringify(report, null, 2));
