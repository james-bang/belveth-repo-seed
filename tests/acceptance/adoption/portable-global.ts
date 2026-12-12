import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, delimiter, dirname, join } from 'node:path';
import { parentPort, workerData } from 'node:worker_threads';
import { anchorCache, findViolations } from '../../../modules/doc-conventions/src/checks/verify-md-links.ts';
import { parseMarkdown, visitMarkdown } from '../../../modules/formats/src/markdown.ts';
import type { Result } from '../../../modules/result.ts';
import { packageCommandRunner, type PackageCommandResult } from '../package-command.ts';

function verifyPortableGlobal(directory: string, tarball: string, env: NodeJS.ProcessEnv, run: ReturnType<typeof packageCommandRunner>): void {
  const npmInstall = ['npm', 'install', '--ignore-scripts', '--no-audit', '--no-fund'] as const;
  function installGlobal(prefix: string) {
    run(`install packed CLI globally in ${basename(prefix)}`, directory, [...npmInstall, '--global', '--prefix', prefix, tarball]);
    const bin = process.platform === 'win32' ? prefix : join(prefix, 'bin');
    const environment: NodeJS.ProcessEnv = { ...env, PATH: [bin, env.PATH].join(delimiter) };
    delete environment.CI;
    delete environment.DSH_ARCHIVE_BASE_REF;
    return environment;
  }
  function initializeGit(root: string) {
    run('initialize Git', root, ['git', 'init', '-b', 'main']);
    run('set fixture author', root, ['git', 'config', 'user.name', 'Package acceptance']);
    run('set fixture email', root, ['git', 'config', 'user.email', 'package@example.invalid']);
  }

  const globalEnv = installGlobal(join(directory, 'first global prefix'));
  const fresh = join(directory, 'clean global host');
  mkdirSync(fresh);
  for (const state of ['no Git repository', 'no first commit']) {
    if (state === 'no first commit') initializeGit(fresh);
    for (const args of [['init', '--dry-run'], ['init']]) {
      const output = run(`default ${args.join(' ')} with ${state}`, fresh, ['repo-seed', ...args], 2, '--checks docs', globalEnv);
      assert.match(output, state === 'no Git repository' ? /Git worktree root/i : /first Git commit/i);
      assert.deepEqual(readdirSync(fresh), state === 'no first commit' ? ['.git'] : []);
    }
  }
  run('commit a Git baseline', fresh, ['git', 'commit', '--allow-empty', '-m', 'baseline']);
  run('bare CLI init in a clean Git repository', fresh, ['repo-seed', 'init'], 0, 'Selected checks: docs, notes', globalEnv);
  run('bare CLI lint immediately after init', fresh, ['repo-seed', 'lint'], 0, 'passed:', globalEnv);
  run('stage portable guidance', fresh, ['git', 'add', '.']);
  run('commit portable guidance', fresh, ['git', 'commit', '-m', 'adopt Repo Seed']);
  run('repeat bare init', fresh, ['repo-seed', 'init'], 0, 'Root instructions: preserve', globalEnv);
  assert.equal(run('confirm repeat did not change the host', fresh, ['git', 'status', '--porcelain']), '');

  const clone = join(directory, 'offline reader');
  run('ordinary clone without local package or custom configuration', directory, ['git', 'clone', '--no-local', fresh, clone]);
  assert.ok(!existsSync(join(clone, 'node_modules')));
  const adoptedDocs = readdirSync(join(clone, '.agents'), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
    .map(entry => join(entry.parentPath, entry.name));
  assert.ok(adoptedDocs.some(path => path.endsWith(join('notes', 'README.md'))));
  const anchors = anchorCache();
  for (const path of [join(clone, 'AGENTS.md'), ...adoptedDocs]) {
    visitMarkdown(parseMarkdown(readFileSync(path, 'utf8')), node => {
      if (node.type === 'link' || node.type === 'definition' || node.type === 'image') {
        assert.doesNotMatch(node.url, /^(?:file:|\/(?!\/))|(?:^|\/)node_modules\//, path);
      }
    });
    assert.deepEqual(findViolations(path, anchors, clone), [], `Portable content: ${path}`);
  }
  const movedEnv = installGlobal(join(directory, 'second global prefix'));
  run('bare CLI lint on moved clone with a different installation', clone, ['repo-seed', 'lint'], 0, 'passed:', movedEnv);

  const legacy = join(directory, 'published 0.1.0 host');
  mkdirSync(legacy);
  const [{ filename, integrity }] = JSON.parse(run('fetch the published 0.1.0 tarball', directory, ['npm', 'pack', '--registry=https://registry.npmjs.org', '--ignore-scripts', '--json', '@belveth/repo-seed@0.1.0']));
  assert.equal(integrity, 'sha512-Ydt7LQISdJU3cJrENYbvZzloP3eirC7Y28bQjxoJOUb74h6yKV6cMuCQvU06uIepoK4FAUokfE4egoOX6uhRQw==');
  const oldTarball = join(directory, filename);
  assert.equal(createHash('sha512').update(readFileSync(oldTarball)).digest('base64'), integrity.slice('sha512-'.length));
  run('install actual 0.1.0 locally', legacy, [...npmInstall, '--save-dev', oldTarball]);
  const read = (file: string) => readFileSync(join(legacy, file), 'utf8');
  const write = (file: string, content: string) => {
    mkdirSync(dirname(join(legacy, file)), { recursive: true });
    writeFileSync(join(legacy, file), content);
  };
  const rootPolicy = '# Host instructions\n\nReview API removals with the client team.\n';
  write('.gitignore', 'node_modules/\n');
  write('AGENTS.md', rootPolicy);
  initializeGit(legacy);
  run('commit 0.1.0 host baseline', legacy, ['git', 'commit', '--allow-empty', '-m', 'baseline']);
  const oldCli = join(legacy, 'node_modules/@belveth/repo-seed/dist/cli.js');
  run('adopt 0.1.0 Docs, Notes and i18n', legacy, [process.execPath, oldCli, 'init', '--checks', 'docs,notes,i18n']);
  write('README.md', '# Stable API\n\nEnglish | [中文](README.zh.md)\n\nKeep the endpoint while clients use it.\n\n## Support\n\nContact the API owners.\n');
  write('README.zh.md', '# 稳定接口\n\n[English](README.md) | 中文\n\n客户还在使用时，保留这个接口。\n\n## 支持\n\n联系接口负责人。\n');
  run('confirm a bilingual pair under 0.1.0', legacy, [process.execPath, oldCli, 'i18n', 'confirm', 'README.md']);
  write('.gitattributes', '*.i18n.yaml merge=dsh-translation-pairing\n');
  const driverKey = 'merge.dsh-translation-pairing.driver';
  run('register the 0.1.0 project-local merge driver', legacy, ['git', 'config', '--local', driverKey, 'sh node_modules/@belveth/repo-seed/modules/i18n/src/merge-translation-pairing-driver.sh %O %A %B %P']);
  const note = `---
type: Decision
title: Keep the stable endpoint
decision_status: implemented
---

## Problem

Existing integrations call the stable endpoint.

## Decision

Keep the endpoint while those clients depend on it.

## Alternatives considered

Removing the endpoint would break existing integrations.

## Consequences

The project continues to support the endpoint.
`;
  const active = '.agents/notes/implemented/architecture/2026-01-01-active.md';
  const archived = '.agents/notes/archived/architecture/2026-01-01-sealed.md';
  write(active, note);
  write(archived, note.replace('decision_status: implemented\n', 'decision_status: implemented\narchive_date: 2026-01-01\n'));
  run('seal a 0.1.0 Note', legacy, [process.execPath, oldCli, 'notes', 'seal', '--base', 'HEAD']);
  const skill = '.agents/skills/seed-maintain-docs/SKILL.md';
  const customization = '\nKeep the API owners on documentation reviews.\n';
  write(skill, read(skill) + customization);
  run('check the legacy project before upgrading', legacy, [process.execPath, oldCli, 'lint']);
  run('stage real legacy adoption', legacy, ['git', 'add', '.']);
  run('commit legacy resources and sealed history', legacy, ['git', 'commit', '-m', 'adopt 0.1.0']);
  const preserved = [active, archived, '.agents/notes/archived/manifest.json', '.agents/repo-seed-config.yml', 'README.md', 'README.zh.md', 'README.i18n.yaml'];
  const original = preserved.map(read);
  const upgrade = (label: string, args: string[], expected = 0) => run(label, legacy, ['repo-seed', ...args], expected, undefined, movedEnv);
  const preview: Result = JSON.parse(upgrade('preview root upgrade', ['init', '--dry-run', '--json'], 2));
  assert.equal(preview.agentEntry?.action, 'review');
  assert.match(preview.agentEntry!.diff!, /npx --no-install repo-seed lint/);
  upgrade('unreviewed upgrade refuses to overwrite adopted files', ['init'], 2);
  const resourceDiff: Result = JSON.parse(upgrade('review static 0.1.0 resources', ['resources', 'diff', '--json']));
  assert.deepEqual(resourceDiff.resources!.checks, ['docs', 'notes', 'i18n']);
  const differences = resourceDiff.resources!.entries.filter(entry => entry.state === 'different');
  assert.ok(differences.some(entry => entry.path === skill));
  assert.equal(run('confirm all upgrade inspection left committed files intact', legacy, ['git', 'status', '--porcelain']), '');
  const patch = join(directory, 'reviewed-upgrade.patch');
  const changes = differences.map(({ path }) => {
    const result: Result = JSON.parse(upgrade(`review changes in ${path}`, ['resources', 'diff', '--json', path]));
    return result.resources!.entries[0]!.diff!;
  });
  writeFileSync(patch, preview.agentEntry!.diff! + changes.join(''));
  run('apply reviewed upgrade hunks', legacy, ['git', 'apply', patch]);
  write(skill, read(skill) + customization);
  upgrade('create missing portable assets without replacing existing files', ['init']);
  assert.ok(read('AGENTS.md').startsWith(rootPolicy));
  assert.ok(read(skill).endsWith(customization));
  run('switch to the delivered merge driver before uninstalling', legacy, ['git', 'config', '--local', driverKey, 'sh .agents/references/i18n/merge-driver.sh %O %A %B %P']);
  run('remove the old project-local dependency', legacy, ['npm', 'uninstall', '--no-audit', '--no-fund', '@belveth/repo-seed']);
  assert.ok(!existsSync(oldCli));
  upgrade('lint the upgraded project with only a global installation', ['lint']);
  assert.deepEqual(preserved.map(read), original);

  run('stage the reviewed upgrade for merge testing', legacy, ['git', 'add', '.']);
  run('commit the reviewed upgrade', legacy, ['git', 'commit', '-m', 'portable adoption']);
  const reviewed = read(skill);
  write(skill, reviewed + '\n[Broken link](missing-release-file.md)\n');
  write('operator.txt', 'Pending host edit\n');
  run('detect a damaged adopted skill', legacy, ['repo-seed', 'lint'], 1, 'missing-release-file.md', movedEnv);
  upgrade('preview recovery without replacing the customized skill', ['init', '--dry-run']);
  assert.match(upgrade('inspect resource drift', ['resources', 'diff', skill]), /missing-release-file.md/);
  run('restore only the damaged path from the reviewed host revision', legacy, ['git', 'restore', '--source=HEAD', '--', skill]);
  assert.equal(read(skill), reviewed);
  assert.equal(read('operator.txt'), 'Pending host edit\n');
  assert.deepEqual(preserved.map(read), original);
  upgrade('verify the recovered host', ['lint']);
  run('branch to change the API policy', legacy, ['git', 'switch', '-c', 'api-policy']);
  write('README.md', read('README.md').replace('Keep the endpoint while clients use it.', 'Keep the endpoint through the next release.'));
  write('README.zh.md', read('README.zh.md').replace('客户还在使用时，保留这个接口。', '在下一次发布时继续保留这个接口。'));
  upgrade('confirm API policy in both languages', ['i18n', 'confirm', 'README.md']);
  run('stage API policy', legacy, ['git', 'add', '.']);
  run('commit API policy', legacy, ['git', 'commit', '-m', 'API policy']);
  run('switch to main for the independent support edit', legacy, ['git', 'switch', 'main']);
  write('README.md', read('README.md').replace('Contact the API owners.', 'Contact the support team.'));
  write('README.zh.md', read('README.zh.md').replace('联系接口负责人。', '联系支持团队。'));
  upgrade('confirm support in both languages', ['i18n', 'confirm', 'README.md']);
  run('stage support edit', legacy, ['git', 'add', '.']);
  run('commit support edit', legacy, ['git', 'commit', '-m', 'support']);
  run('merge divergent bilingual edits using only the global CLI', legacy, ['git', 'merge', '--no-commit', 'api-policy'], 0, undefined, movedEnv);
  assert.equal(run('merge leaves no unmerged pairing records', legacy, ['git', 'ls-files', '--unmerged']), '');
  upgrade('check the merged bilingual record from the Git index', ['i18n', 'check', '--cached', 'README.md']);
  assert.match(read('README.md'), /next release\.[\s\S]+support team\./);
  assert.match(read('README.zh.md'), /下一次发布[\s\S]+支持团队/);
}

const { directory, tarball, env }: { directory: string; tarball: string; env: NodeJS.ProcessEnv } = workerData;
const results: PackageCommandResult[] = [];
try {
  verifyPortableGlobal(directory, tarball, env, packageCommandRunner(env, results));
} finally {
  parentPort!.postMessage(results);
}
