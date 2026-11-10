// Adapted from inkeep/open-knowledge@d167c025, packages/server/src/lint/markdownlint-discovery.test.ts (GPL-3.0-or-later).
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  discoverMarkdownlintConfig,
  resolveNativeMarkdownlintConfig,
} from '../../src/wiki/markdown-config.ts';

let dir: string;

function write(name: string, content: string): void {
  const abs = join(dir, name);
  mkdirSync(join(abs, '..'), { recursive: true });
  writeFileSync(abs, content, 'utf-8');
}

beforeEach(() => {
  dir = realpathSync(mkdtempSync(join(tmpdir(), 'ok-mdl-discovery-')));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('discoverMarkdownlintConfig', () => {
  test('returns null when no native file exists', () => {
    assert.equal(discoverMarkdownlintConfig(dir), null);
  });

  test('reads a .markdownlint.json file', () => {
    write(
      '.markdownlint.json',
      JSON.stringify({ MD013: false, MD033: { allowed_elements: ['br'] } }),
    );
    assert.deepEqual(discoverMarkdownlintConfig(dir), {
      rules: { MD013: false, MD033: { allowed_elements: ['br'] } },
      file: '.markdownlint.json',
      problems: [],
    });
  });

  test('reads a .markdownlint.yaml file', () => {
    write('.markdownlint.yaml', 'MD013: false\nMD007:\n  indent: 4\n');
    assert.deepEqual(discoverMarkdownlintConfig(dir)?.rules, { MD013: false, MD007: { indent: 4 } });
  });

  test('strips comments from a .markdownlint.jsonc file', () => {
    write('.markdownlint.jsonc', '{\n  // line height\n  "MD013": false /* off */\n}\n');
    assert.deepEqual(discoverMarkdownlintConfig(dir)?.rules, { MD013: false });
  });

  test('strips the `$schema` meta key (never reaches the rules object)', () => {
    write(
      '.markdownlint.json',
      JSON.stringify({
        $schema:
          'https://raw.githubusercontent.com/DavidAnson/markdownlint/main/schema/.markdownlint.jsonc',
        MD013: false,
      }),
    );
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false });
    assert.deepEqual(found?.problems, []);
  });

  test('jsonc wins over json when both exist (precedence)', () => {
    write('.markdownlint.json', JSON.stringify({ MD013: true }));
    write('.markdownlint.jsonc', '{ "MD013": false }');
    const found = discoverMarkdownlintConfig(dir);
    assert.equal(found?.file, '.markdownlint.jsonc');
    assert.deepEqual(found?.rules, { MD013: false });
  });

  test('a malformed file yields rules null + a loud problem, not silence', () => {
    write('.markdownlint.json', '{ not valid json');
    const found = discoverMarkdownlintConfig(dir);
    assert.equal(found?.rules, null);
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('malformed markdownlint config'));
  });

  test('a malformed-file problem carries the parser detail, not just the verdict', () => {
    write('.markdownlint.json', '{ not valid json');
    const found = discoverMarkdownlintConfig(dir);
    assert.match(found?.problems[0]!, /malformed markdownlint config: .+ \(.+at offset \d+\)/);
  });

  test('tolerates trailing commas in .markdownlint.jsonc (full JSONC)', () => {
    write('.markdownlint.jsonc', '{\n  "MD013": false,\n  "MD041": false,\n}\n');
    assert.deepEqual(discoverMarkdownlintConfig(dir)?.rules, { MD013: false, MD041: false });
  });

  test('tolerates a leading BOM (jsonc-parser flags it as an error but parses fine)', () => {
    write('.markdownlint.json', '\uFEFF{ "MD013": false }');
    assert.deepEqual(discoverMarkdownlintConfig(dir)?.rules, { MD013: false });
  });

  test('rejects a half-parseable file rather than linting with a partial config', () => {
    write('.markdownlint.jsonc', '{ "MD013": false, "MD041" }');
    assert.equal(discoverMarkdownlintConfig(dir)?.rules, null);
  });

  test('an executable config is detected, declined, and loudly reported', () => {
    write('.markdownlint.cjs', 'module.exports = { MD013: false };');
    const found = discoverMarkdownlintConfig(dir);
    assert.equal(found?.rules, null);
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('executable markdownlint config detected but not executed'));
  });
});

describe('extends resolution', () => {
  test('flattens a relative-path extends chain, child keys winning', () => {
    write('base.json', JSON.stringify({ MD013: true, MD041: false }));
    write('.markdownlint.json', JSON.stringify({ extends: './base.json', MD013: false }));
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false, MD041: false });
    assert.deepEqual(found?.problems, []);
  });

  test('extends resolves relative to the extending FILE, transitively', () => {
    write('shared/root.json', JSON.stringify({ MD041: false }));
    write('shared/mid.json', JSON.stringify({ extends: './root.json', MD013: true }));
    write('.markdownlint.json', JSON.stringify({ extends: './shared/mid.json', MD010: false }));
    assert.deepEqual(discoverMarkdownlintConfig(dir)?.rules, {
      MD041: false,
      MD013: true,
      MD010: false,
    });
  });

  test('declines a package-name extends with a loud problem, keeping own keys', () => {
    write(
      '.markdownlint.json',
      JSON.stringify({ extends: 'markdownlint/style/relaxed', MD013: false }),
    );
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false });
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('package extends is not supported'));
  });

  test('refuses an extends target that escapes the project root', () => {
    write('.markdownlint.json', JSON.stringify({ extends: '../outside.json', MD013: false }));
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false });
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('refusing extends target outside the project'));
  });

  test('breaks an extends cycle with a problem instead of hanging', () => {
    write('a.json', JSON.stringify({ extends: './b.json', MD013: false }));
    write('b.json', JSON.stringify({ extends: './a.json', MD041: false }));
    write('.markdownlint.json', JSON.stringify({ extends: './a.json' }));
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false, MD041: false });
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('extends cycle'));
  });

  test('refuses an extends target whose SYMLINK realpath escapes the project', () => {
    const outside = mkdtempSync(join(tmpdir(), 'ok-mdl-outside-'));
    try {
      writeFileSync(join(outside, 'evil.json'), JSON.stringify({ MD041: false }), 'utf-8');
      symlinkSync(join(outside, 'evil.json'), join(dir, 'linked.json'));
      write('.markdownlint.json', JSON.stringify({ extends: './linked.json', MD013: false }));
      const found = discoverMarkdownlintConfig(dir);
      assert.deepEqual(found?.rules, { MD013: false });
      assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('refusing extends target outside the project'));
    } finally {
      rmSync(outside, { recursive: true, force: true });
    }
  });

  test('a missing extends target is a problem, own keys survive', () => {
    write('.markdownlint.json', JSON.stringify({ extends: './nope.json', MD013: false }));
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false });
    assert.equal(found?.problems?.length, 1);
    assert.ok(found?.problems?.[0]?.includes('cannot read'));
  });

  test('a cannot-read problem carries the underlying errno detail', () => {
    write('.markdownlint.json', JSON.stringify({ extends: './nope.json', MD013: false }));
    const found = discoverMarkdownlintConfig(dir);
    assert.match(found?.problems[0]!, /cannot read .*nope\.json: .*ENOENT/);
  });

  test('extends: null means no inheritance (markdownlint semantics), not a problem', () => {
    write('.markdownlint.json', JSON.stringify({ extends: null, MD013: false }));
    const found = discoverMarkdownlintConfig(dir);
    assert.deepEqual(found?.rules, { MD013: false });
    assert.deepEqual(found?.problems, []);
  });
});

describe('resolveNativeMarkdownlintConfig (per-dir cascade, cli2 semantics)', () => {
  test('nearest file on the doc→root walk governs, WHOLESALE (no per-rule merge)', () => {
    write('.markdownlint.json', JSON.stringify({ MD013: false, MD041: false }));
    write('notes/.markdownlint.json', JSON.stringify({ MD010: false }));
    mkdirSync(join(dir, 'notes/deep'), { recursive: true });
    const near = resolveNativeMarkdownlintConfig(join(dir, 'notes/deep'), dir);
    assert.deepEqual(near?.rules, { MD010: false });
    assert.equal(near?.file, join('notes', '.markdownlint.json'));
  });

  test('falls back to the root file when no nearer file exists', () => {
    write('.markdownlint.json', JSON.stringify({ MD013: false }));
    mkdirSync(join(dir, 'a/b'), { recursive: true });
    assert.deepEqual(resolveNativeMarkdownlintConfig(join(dir, 'a/b'), dir)?.rules, { MD013: false });
  });

  test('returns null when nothing governs (no upward search above the root)', () => {
    mkdirSync(join(dir, 'a'), { recursive: true });
    assert.equal(resolveNativeMarkdownlintConfig(join(dir, 'a'), dir), null);
  });

  test('a subfolder inherits the root config the native way: explicit extends', () => {
    write('.markdownlint.json', JSON.stringify({ MD013: false, MD041: false }));
    write(
      'notes/.markdownlint.json',
      JSON.stringify({ extends: '../.markdownlint.json', MD010: false }),
    );
    mkdirSync(join(dir, 'notes'), { recursive: true });
    assert.deepEqual(resolveNativeMarkdownlintConfig(join(dir, 'notes'), dir)?.rules, {
      MD013: false,
      MD041: false,
      MD010: false,
    });
  });

  test('a docDir outside the root clamps to the root', () => {
    write('.markdownlint.json', JSON.stringify({ MD013: false }));
    assert.deepEqual(resolveNativeMarkdownlintConfig(join(dir, '..'), dir)?.rules, { MD013: false });
  });
});
