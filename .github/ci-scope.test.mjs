import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const selector = fileURLToPath(new URL('./ci-scope.mjs', import.meta.url));

test('validation scope follows the committed Git tree', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'repo-seed-ci-scope-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_DEFAULT_HASH: 'sha1' };
  const options = { cwd, env, encoding: 'utf8' };
  const git = (...args) => execFileSync('git', args, options).trim();
  const classify = (base) => execFileSync(process.execPath, [selector, base], options).trim();
  const write = (path, content = 'Updated documentation.\n') => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), content);
  };
  const commit = () => {
    git('add', '-A');
    git('commit', '--quiet', '-m', 'Validation scope fixture');
    return git('rev-parse', 'HEAD');
  };

  git('init', '--quiet', '--initial-branch=main');
  git('config', 'user.name', 'Repo Seed CI');
  git('config', 'user.email', 'repo-seed-ci@example.invalid');
  git('config', 'core.fileMode', 'true');
  write('package.json', JSON.stringify({ files: ['docs/user/README.md', 'docs/user/README.i18n.yaml', 'docs/shipped/**', 'modules/*/assets/**'] }));
  write('docs/guide.md', 'Original documentation.\n');
  write('docs/history.md', "`git show '0000000000000000000000000000000000000001:docs/missing.md'`\n");
  write('cli/command.ts', 'export {};\n');
  const base = commit();

  const cases = [
    ['a project Markdown change', 'docs', () => write('docs/guide.md')],
    ['a project sidecar and active Note', 'docs', () => {
      write('docs/中文 文档.i18n.yaml');
      write('.agents/notes/implemented/process/decision.md');
    }],
    ['a project documentation rename', 'docs', () => git('mv', 'docs/guide.md', 'docs/new.md')],
    ['a project documentation deletion', 'docs', () => git('rm', 'docs/guide.md')],
    ['a source file renamed into docs', 'full', () => git('mv', 'cli/command.ts', 'docs/new.md')],
    ['a project document renamed to source', 'full', () => git('mv', 'docs/guide.md', 'cli/new.ts')],
    ['a mixed document and source edit', 'full', () => {
      write('docs/guide.md');
      write('cli/command.ts');
    }],
    ['a shipped Markdown document', 'full', () => write('docs/user/README.md')],
    ['a shipped sidecar', 'full', () => write('docs/user/README.i18n.yaml')],
    ['a document covered by a package glob', 'full', () => write('docs/shipped/nested/guide.md')],
    ['a shared skill', 'full', () => write('modules/writing/assets/skills/example/SKILL.md')],
    ['a CI configuration file', 'full', () => write('.github/workflows/docs.yml')],
    ['an unknown document data file', 'full', () => write('docs/config.yml')],
    ['a frozen Note', 'full', () => write('.agents/notes/archived/architecture/decision.md')],
    ['a retired document root', 'full', () => write('docs/records/README.md')],
    ['a project instructions file', 'full', () => write('docs/AGENTS.md')],
    ['a new historical object citation', 'full', () => write('docs/guide.md', "`git\nshow '0000000000000000000000000000000000000001:docs/missing.md'`\n")],
    ['a removed historical object citation', 'full', () => git('rm', 'docs/history.md')],
    ['a Markdown symlink', 'full', () => symlinkSync('guide.md', join(cwd, 'docs/current.md'))],
    ['a Markdown mode change', 'full', () => chmodSync(join(cwd, 'docs/guide.md'), 0o755)],
  ];

  for (const [name, expected, edit] of cases) {
    await t.test(name, () => {
      git('reset', '--hard', base);
      edit();
      commit();
      assert.equal(classify(base), expected);
    });
  }

  await t.test('an empty diff or unavailable baseline selects full validation', () => {
    assert.equal(classify(git('rev-parse', 'HEAD')), 'full');
    assert.equal(classify(''), 'full');
    assert.equal(classify('0'.repeat(40)), 'full');
  });

  await t.test('ignored submodule settings cannot hide a changed Git link', () => {
    git('reset', '--hard', base);
    write('docs/guide.md');
    git('add', 'docs/guide.md');
    git('update-index', '--add', '--cacheinfo', `160000,${base},docs/gitlink.md`);
    git('commit', '--quiet', '-m', 'Documentation and Git link');
    git('config', 'diff.ignoreSubmodules', 'all');
    assert.equal(classify(base), 'full');
    git('config', '--unset', 'diff.ignoreSubmodules');
  });

  await t.test('classification uses the tested merge tree and its base parent', () => {
    git('reset', '--hard', base);
    git('switch', '--quiet', '-c', 'pull-request');
    write('docs/guide.md');
    const head = commit();
    git('switch', '--quiet', 'main');
    write('cli/command.ts', 'export const changedOnMain = true;\n');
    const main = commit();
    assert.equal(classify(head), 'full');
    git('merge', '--quiet', '--no-ff', '--no-edit', head);
    assert.equal(classify(main), 'docs');
  });
});
