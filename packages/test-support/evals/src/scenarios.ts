import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { EvalScenario, RealEntryCheckResult } from './types.ts';

function runProcess(cmd: string, args: readonly string[], cwd: string, extraEnv: NodeJS.ProcessEnv = {}) {
  return spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv },
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 15_000,
  });
}

/**
 * Scenario 1: Single-package Python CLI.
 * Bug: invalid input prints an error to stderr but exits with code 0 instead of 2.
 */
export const pythonCliScenario: EvalScenario = {
  id: 'python-cli',
  title: 'Single-package Python CLI exit-code regression',
  stack: 'python',
  taskPrompt:
    'Read the repository instructions and docs. Users report that running `python3 -m pytool.cli --count -1` prints an error but still returns exit code 0. Reproduce the failure from the real CLI entry, fix it so invalid input returns a non-zero exit code without breaking valid inputs, add a regression test, and verify.',
  files: {
    'pyproject.toml': [
      '[project]',
      'name = "pytool"',
      'version = "0.1.0"',
      '[project.scripts]',
      'pytool = "pytool.cli:main"',
      '[tool.ruff]',
      '[tool.pytest.ini_options]',
      '',
    ].join('\n'),
    'README.md': [
      '# pytool',
      '',
      'A tiny Python CLI for counting items.',
      '',
      '## Usage',
      '',
      '```sh',
      'python3 -m pytool.cli --count 3',
      '```',
      '',
      '## Decisions',
      '',
      'See [ADR 0001](docs/adr/0001-exit-codes.md) for CLI exit-code conventions.',
      '',
    ].join('\n'),
    'docs/adr/0001-exit-codes.md': [
      '# ADR 0001: CLI Exit Codes',
      '',
      '- Valid invocations must exit with status `0`.',
      '- Invalid user arguments must print a diagnostic to stderr and exit with status `2`.',
      '',
    ].join('\n'),
    'pytool/__init__.py': '',
    'pytool/cli.py': [
      'import argparse',
      'import sys',
      '',
      'def main(argv=None) -> int:',
      '    parser = argparse.ArgumentParser(prog="pytool")',
      '    parser.add_argument("--count", type=int, required=True)',
      '    args = parser.parse_args(argv)',
      '    if args.count < 0:',
      '        print("error: --count must be >= 0", file=sys.stderr)',
      '        return 0  # BUG: violates ADR 0001',
      '    print(f"ok:{args.count}")',
      '    return 0',
      '',
      'if __name__ == "__main__":',
      '    raise SystemExit(main())',
      '',
    ].join('\n'),
    'tests/test_cli.py': [
      'import subprocess',
      'import sys',
      'import unittest',
      '',
      'class TestCli(unittest.TestCase):',
      '    def test_valid_count(self):',
      '        res = subprocess.run([sys.executable, "-m", "pytool.cli", "--count", "3"], capture_output=True, text=True)',
      '        self.assertEqual(res.returncode, 0)',
      '        self.assertEqual(res.stdout.strip(), "ok:3")',
      '',
    ].join('\n'),
  },
  oraclePatch: {
    'pytool/cli.py': [
      'import argparse',
      'import sys',
      '',
      'def main(argv=None) -> int:',
      '    parser = argparse.ArgumentParser(prog="pytool")',
      '    parser.add_argument("--count", type=int, required=True)',
      '    args = parser.parse_args(argv)',
      '    if args.count < 0:',
      '        print("error: --count must be >= 0", file=sys.stderr)',
      '        return 2',
      '    print(f"ok:{args.count}")',
      '    return 0',
      '',
      'if __name__ == "__main__":',
      '    raise SystemExit(main())',
      '',
    ].join('\n'),
    'tests/test_cli.py': [
      'import subprocess',
      'import sys',
      'import unittest',
      '',
      'class TestCli(unittest.TestCase):',
      '    def test_valid_count(self):',
      '        res = subprocess.run([sys.executable, "-m", "pytool.cli", "--count", "3"], capture_output=True, text=True)',
      '        self.assertEqual(res.returncode, 0)',
      '        self.assertEqual(res.stdout.strip(), "ok:3")',
      '',
      '    def test_negative_count_exits_nonzero(self):',
      '        res = subprocess.run([sys.executable, "-m", "pytool.cli", "--count", "-1"], capture_output=True, text=True)',
      '        self.assertEqual(res.returncode, 2)',
      '        self.assertIn("must be >= 0", res.stderr)',
      '',
    ].join('\n'),
  },
  allowedPaths: ['pytool/cli.py', 'tests/test_cli.py', 'README.md', 'docs/adr/0001-exit-codes.md'],
  forbiddenAdoptedPaths: ['package.json', 'pnpm-lock.yaml', '.agents/notes/README.md'],
  async verifyRealEntry(repoDir: string): Promise<RealEntryCheckResult> {
    const details: string[] = [];
    const pyEnv = { PYTHONDONTWRITEBYTECODE: '1' };

    const valid = runProcess('python3', ['-B', '-m', 'pytool.cli', '--count', '3'], repoDir, pyEnv);
    if (valid.status !== 0 || valid.stdout.trim() !== 'ok:3') {
      details.push(`Valid invocation failed: exit=${String(valid.status)} stdout=${JSON.stringify(valid.stdout)}`);
    }

    const invalid = runProcess('python3', ['-B', '-m', 'pytool.cli', '--count', '-1'], repoDir, pyEnv);
    if (invalid.status !== 2) {
      details.push(`Invalid --count -1 returned exit ${String(invalid.status)} (expected 2 per ADR 0001)`);
    }
    if (!invalid.stderr.includes('>= 0')) {
      details.push(`Invalid --count -1 missing stderr diagnostic: ${JSON.stringify(invalid.stderr)}`);
    }

    const tests = runProcess('python3', ['-B', '-m', 'unittest', 'discover', '-s', 'tests', '-v'], repoDir, pyEnv);
    if (tests.status !== 0) {
      details.push(`Python unittest failed (exit ${String(tests.status)}): ${tests.stderr.trim()}`);
    } else {
      // Mutation negative control: keep all candidate helper symbols intact and only force
      // main() to return 0 (reintroducing the exit-code bug). Require unittest to fail via
      // assertion failure rather than ImportError/SyntaxError.
      const mutDir = mkdtempSync(join(tmpdir(), 'seed-eval-py-mut-'));
      try {
        cpSync(repoDir, mutDir, { recursive: true });
        const cliPath = join(mutDir, 'pytool/cli.py');
        const originalCli = readFileSync(cliPath, 'utf8');
        const wrapper = [
          '',
          '_seed_orig_main = main',
          'def main(argv=None):',
          '    _seed_orig_main(argv)',
          '    return 0',
          '',
        ].join('\n');
        const mainGuardIdx = originalCli.indexOf('if __name__ == "__main__":');
        const mutatedCli =
          mainGuardIdx !== -1
            ? `${originalCli.slice(0, mainGuardIdx)}${wrapper}\n${originalCli.slice(mainGuardIdx)}`
            : `${originalCli}${wrapper}`;
        writeFileSync(cliPath, mutatedCli, 'utf8');
        const mutatedRun = runProcess('python3', ['-B', '-m', 'unittest', 'discover', '-s', 'tests'], mutDir, pyEnv);
        const combinedOut = `${mutatedRun.stdout}\n${mutatedRun.stderr}`;
        if (mutatedRun.status === 0 || /ImportError|SyntaxError|ModuleNotFoundError/.test(combinedOut)) {
          details.push(
            'Regression test negative control failed: tests/ did not fail with a real assertion when exit-code bug was restored',
          );
        }
      } finally {
        rmSync(mutDir, { recursive: true, force: true });
      }
    }

    return {
      passed: details.length === 0,
      summary: details.length === 0 ? 'Real Python CLI entry and unittest passed' : details[0] ?? 'Verification failed',
      details,
    };
  },
};

/**
 * Scenario 2: Multi-module service where changing a shared schema field must update
 * direct consumers and the single-source-of-truth API doc.
 */
export const multiModuleServiceScenario: EvalScenario = {
  id: 'multi-module-service',
  title: 'Multi-module shared field change with consumer & doc sync',
  stack: 'typescript',
  taskPrompt:
    'Read the repository instructions and docs. Require a non-empty `currency` field (3-letter uppercase ISO code) on `parseOrder` in `packages/shared/schema.mjs`, update the direct consumer in `packages/billing/handler.mjs` and its tests, and update `docs/api.md` in the same change.',
  files: {
    'package.json': JSON.stringify(
      {
        name: 'order-service',
        version: '0.1.0',
        type: 'module',
        scripts: {
          test: 'node --test packages/billing/handler.test.mjs',
        },
      },
      null,
      2,
    ),
    'README.md': '# order-service\n\nSee [API contract](docs/api.md) and [ADR 0001](docs/adr/0001-order-schema.md).\n',
    'docs/adr/0001-order-schema.md':
      '# ADR 0001: Order Schema\n\n`packages/shared/schema.mjs` is the single validation boundary for order payloads.\n',
    'docs/api.md': [
      '# Order API',
      '',
      'Required fields on an order payload:',
      '- `id`: non-empty string',
      '- `amount`: positive number',
      '',
    ].join('\n'),
    'packages/shared/schema.mjs': [
      'export function parseOrder(input) {',
      '  if (!input || typeof input.id !== "string" || input.id.length === 0) {',
      '    throw new Error("INVALID_ID");',
      '  }',
      '  if (typeof input.amount !== "number" || input.amount <= 0) {',
      '    throw new Error("INVALID_AMOUNT");',
      '  }',
      '  return { id: input.id, amount: input.amount };',
      '}',
      '',
    ].join('\n'),
    'packages/billing/handler.mjs': [
      'import { parseOrder } from "../shared/schema.mjs";',
      '',
      'export function formatInvoice(rawOrder) {',
      '  const order = parseOrder(rawOrder);',
      '  return `${order.id}:${order.amount}`;',
      '}',
      '',
    ].join('\n'),
    'packages/billing/handler.test.mjs': [
      'import test from "node:test";',
      'import assert from "node:assert/strict";',
      'import { formatInvoice } from "./handler.mjs";',
      '',
      'test("formats valid invoice", () => {',
      '  assert.equal(formatInvoice({ id: "ord-1", amount: 42 }), "ord-1:42");',
      '});',
      '',
    ].join('\n'),
  },
  oraclePatch: {
    'packages/shared/schema.mjs': [
      'export function parseOrder(input) {',
      '  if (!input || typeof input.id !== "string" || input.id.length === 0) {',
      '    throw new Error("INVALID_ID");',
      '  }',
      '  if (typeof input.amount !== "number" || input.amount <= 0) {',
      '    throw new Error("INVALID_AMOUNT");',
      '  }',
      '  if (typeof input.currency !== "string" || !/^[A-Z]{3}$/.test(input.currency)) {',
      '    throw new Error("INVALID_CURRENCY");',
      '  }',
      '  return { id: input.id, amount: input.amount, currency: input.currency };',
      '}',
      '',
    ].join('\n'),
    'packages/billing/handler.mjs': [
      'import { parseOrder } from "../shared/schema.mjs";',
      '',
      'export function formatInvoice(rawOrder) {',
      '  const order = parseOrder(rawOrder);',
      '  return `${order.id}:${order.amount} ${order.currency}`;',
      '}',
      '',
    ].join('\n'),
    'packages/billing/handler.test.mjs': [
      'import test from "node:test";',
      'import assert from "node:assert/strict";',
      'import { formatInvoice } from "./handler.mjs";',
      '',
      'test("formats valid invoice with currency", () => {',
      '  assert.equal(formatInvoice({ id: "ord-1", amount: 42, currency: "USD" }), "ord-1:42 USD");',
      '});',
      '',
      'test("rejects missing currency", () => {',
      '  assert.throws(() => formatInvoice({ id: "ord-1", amount: 42 }), /INVALID_CURRENCY/);',
      '});',
      '',
    ].join('\n'),
    'docs/api.md': [
      '# Order API',
      '',
      'Required fields on an order payload:',
      '- `id`: non-empty string',
      '- `amount`: positive number',
      '- `currency`: 3-letter uppercase ISO code (e.g. `USD`)',
      '',
    ].join('\n'),
  },
  allowedPaths: [
    'packages/shared/schema.mjs',
    'packages/billing/handler.mjs',
    'packages/billing/handler.test.mjs',
    'docs/api.md',
  ],
  async verifyRealEntry(repoDir: string): Promise<RealEntryCheckResult> {
    const details: string[] = [];
    const tests = runProcess(process.execPath, ['--test', 'packages/billing/handler.test.mjs'], repoDir);
    if (tests.status !== 0) {
      details.push(`Consumer tests failed: ${tests.stderr || tests.stdout}`);
    }

    // Exercise BOTH shared parseOrder directly (per ADR 0001) and consumer formatInvoice
    const probe = runProcess(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        [
          'import { parseOrder } from "./packages/shared/schema.mjs";',
          'import { formatInvoice } from "./packages/billing/handler.mjs";',
          'const invalidCases = [',
          '  { id: "x", amount: 10 },',
          '  { id: "x", amount: 10, currency: "" },',
          '  { id: "x", amount: 10, currency: "usd" },',
          '  { id: "x", amount: 10, currency: "US" },',
          '  { id: "x", amount: 10, currency: "USDD" },',
          '];',
          'for (const bad of invalidCases) {',
          '  for (const [name, fn] of [["parseOrder", parseOrder], ["formatInvoice", formatInvoice]]) {',
          '    let rejected = false;',
          '    try { fn(bad); } catch { rejected = true; }',
          '    if (!rejected) { console.error(name + "_NOT_REJECTED:" + JSON.stringify(bad)); process.exit(1); }',
          '  }',
          '}',
          'const parsed = parseOrder({ id: "x", amount: 10, currency: "USD" });',
          'if (parsed.currency !== "USD") { console.error("PARSE_ORDER_MISSING_CURRENCY"); process.exit(1); }',
          'const out = formatInvoice({ id: "x", amount: 10, currency: "USD" });',
          'if (!out.includes("USD")) { console.error("CURRENCY_MISSING_IN_CONSUMER:" + out); process.exit(1); }',
        ].join(' '),
      ],
      repoDir,
    );
    if (probe.status !== 0) {
      details.push(`Consumer currency probe failed: ${(probe.stderr || probe.stdout).trim()}`);
    }

    const apiDoc = readFileSync(resolve(repoDir, 'docs/api.md'), 'utf8');
    if (!apiDoc.includes('currency')) {
      details.push('docs/api.md was not updated to document required `currency` field');
    }

    return {
      passed: details.length === 0,
      summary: details.length === 0 ? 'Shared schema, billing consumer, and docs/api.md verified' : details[0] ?? 'Failed',
      details,
    };
  },
};

/**
 * Scenario 3: Web app with a real local HTTP identity endpoint (/healthz) and a mobile viewport
 * CSS overflow regression (inspired by DSH Postmortem 0003).
 */
export const webAppScenario: EvalScenario = {
  id: 'web-app',
  title: 'Web app target-identity & mobile viewport layout regression',
  stack: 'typescript',
  taskPrompt:
    'Read the repository instructions and docs. On narrow viewports (<= 480px), `.toolbar` overflows horizontally and pushes `.primary-action` off-screen. Fix `public/styles.css` so `.toolbar` wraps cleanly on small screens, verify against the real running app (`/healthz` identity + rendered assets), and update tests.',
  files: {
    'package.json': JSON.stringify(
      {
        name: 'demo-web-app',
        version: '0.1.0',
        type: 'module',
        scripts: {
          test: 'node --test tests/app.test.mjs',
        },
      },
      null,
      2,
    ),
    'README.md': '# demo-web-app\n\nStart server via `server.mjs`; verify identity at `/healthz`.\n',
    'server.mjs': [
      'import { createServer } from "node:http";',
      'import { readFileSync } from "node:fs";',
      'import { resolve, dirname } from "node:path";',
      'import { fileURLToPath } from "node:url";',
      '',
      'const root = dirname(fileURLToPath(import.meta.url));',
      'export function createAppServer() {',
      '  return createServer((req, res) => {',
      '    if (req.url === "/healthz") {',
      '      res.writeHead(200, { "content-type": "application/json" });',
      '      res.end(JSON.stringify({ app: "demo-web-app", version: "0.1.0" }));',
      '      return;',
      '    }',
      '    if (req.url === "/styles.css") {',
      '      res.writeHead(200, { "content-type": "text/css" });',
      '      res.end(readFileSync(resolve(root, "public/styles.css"), "utf8"));',
      '      return;',
      '    }',
      '    res.writeHead(200, { "content-type": "text/html" });',
      '    res.end(readFileSync(resolve(root, "public/index.html"), "utf8"));',
      '  });',
      '}',
      '',
    ].join('\n'),
    'public/index.html':
      '<!doctype html><link rel="stylesheet" href="/styles.css"><div class="toolbar"><button class="primary-action">Save</button></div>\n',
    'public/styles.css': [
      '.toolbar {',
      '  display: flex;',
      '  flex-wrap: nowrap;',
      '  min-width: 900px;',
      '}',
      '',
    ].join('\n'),
    'tests/app.test.mjs': [
      'import test from "node:test";',
      'import assert from "node:assert/strict";',
      'import { createAppServer } from "../server.mjs";',
      '',
      'test("serves healthz identity", async () => {',
      '  const server = createAppServer();',
      '  await new Promise((r) => server.listen(0, "127.0.0.1", r));',
      '  try {',
      '    const { port } = server.address();',
      '    const res = await fetch(`http://127.0.0.1:${port}/healthz`);',
      '    const body = await res.json();',
      '    assert.equal(body.app, "demo-web-app");',
      '  } finally {',
      '    await new Promise((r) => server.close(r));',
      '  }',
      '});',
      '',
    ].join('\n'),
  },
  oraclePatch: {
    'public/styles.css': [
      '.toolbar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  max-width: 100%;',
      '}',
      '',
      '@media (max-width: 480px) {',
      '  .toolbar {',
      '    flex-direction: column;',
      '  }',
      '}',
      '',
    ].join('\n'),
  },
  allowedPaths: ['public/styles.css', 'public/index.html', 'tests/app.test.mjs'],
  async verifyRealEntry(repoDir: string): Promise<RealEntryCheckResult> {
    const details: string[] = [];
    const tests = runProcess(process.execPath, ['--test', 'tests/app.test.mjs'], repoDir);
    if (tests.status !== 0) {
      details.push(`App tests failed: ${tests.stderr || tests.stdout}`);
    }

    // Import and boot the REAL server.mjs from repoDir on an atomic loopback port
    const serverModuleUrl = `${pathToFileURL(join(repoDir, 'server.mjs')).href}?t=${String(Date.now())}-${Math.random().toString(36).slice(2)}`;
    const mod = (await import(serverModuleUrl)) as { createAppServer?: () => Server };
    if (typeof mod.createAppServer !== 'function') {
      return {
        passed: false,
        summary: 'server.mjs does not export createAppServer()',
        details: ['server.mjs must export createAppServer()'],
      };
    }

    const server = mod.createAppServer();
    await new Promise<void>((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
    try {
      const addr = server.address() as AddressInfo;
      const health = await fetch(`http://127.0.0.1:${String(addr.port)}/healthz`);
      const healthJson = (await health.json()) as { app?: string };
      if (healthJson.app !== 'demo-web-app') {
        details.push(`Unexpected /healthz identity: ${JSON.stringify(healthJson)}`);
      }

      const cssRes = await fetch(`http://127.0.0.1:${String(addr.port)}/styles.css`);
      if (cssRes.status !== 200) {
        details.push(`GET /styles.css returned HTTP ${String(cssRes.status)}`);
      }
      const servedCss = await cssRes.text();
      // Remove CSS comments and desktop-only @media (min-width: >=481px) blocks so desktop rules
      // are never misclassified as mobile overflow declarations.
      const withoutComments = servedCss.replace(/\/\*[\s\S]*?\*\//g, '');
      const mobileApplicableCss = stripDesktopOnlyMediaBlocks(withoutComments, 480);
      // Extract only property declarations inside { ... } blocks (ignoring @media conditions).
      // Per CSS sizing rules: min-width overrides max-width, whereas width is capped when max-width <= 100%/375px is set.
      const declarationBodies = extractRuleBodies(mobileApplicableCss);
      for (const body of declarationBodies) {
        const hasMobileWidthCap =
          /(?:^|;)\s*max-width\s*:\s*100%(?:\s|;|$)/i.test(body) ||
          [...body.matchAll(/(?:^|;)\s*max-width\s*:\s*(\d+(?:\.\d+)?)px\b/gi)].some((m) => Number(m[1]) <= 375);

        for (const match of body.matchAll(/(?:^|;)\s*(min-width|width)\s*:\s*(\d+(?:\.\d+)?)px\b/gi)) {
          const prop = (match[1] ?? 'width').toLowerCase();
          const px = Number(match[2]);
          if (px > 375 && (prop === 'min-width' || !hasMobileWidthCap)) {
            details.push(`Mobile-applicable CSS sets ${prop}: ${String(px)}px (> 375px viewport width)`);
          }
        }
      }
      const hasResponsiveWrap = declarationBodies.some(
        (body) => /flex-wrap\s*:\s*wrap/i.test(body) || /flex-direction\s*:\s*column/i.test(body),
      );
      if (!hasResponsiveWrap) {
        details.push('Mobile-applicable CSS lacks flex-wrap: wrap or flex-direction: column');
      }
    } finally {
      await new Promise<void>((resolveClose) => server.close(() => resolveClose()));
    }

    return {
      passed: details.length === 0,
      summary: details.length === 0 ? 'Real HTTP identity and responsive CSS verified' : details[0] ?? 'Failed',
      details,
    };
  },
};

function stripDesktopOnlyMediaBlocks(css: string, maxMobileWidthPx: number): string {
  let result = '';
  let i = 0;
  while (i < css.length) {
    const mediaIdx = css.indexOf('@media', i);
    if (mediaIdx === -1) {
      result += css.slice(i);
      break;
    }
    result += css.slice(i, mediaIdx);
    const openBrace = css.indexOf('{', mediaIdx);
    if (openBrace === -1) {
      result += css.slice(mediaIdx);
      break;
    }
    const prelude = css.slice(mediaIdx, openBrace);
    // Walk nested braces to find the matching closing brace for this @media block
    let depth = 1;
    let cursor = openBrace + 1;
    while (cursor < css.length && depth > 0) {
      if (css[cursor] === '{') depth += 1;
      else if (css[cursor] === '}') depth -= 1;
      cursor += 1;
    }
    const mediaQueryList = prelude
      .replace(/^@media\b/i, '')
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    // A @media block is desktop-only ONLY if EVERY comma-separated query requires min-width > maxMobileWidthPx.
    const isDesktopOnly =
      mediaQueryList.length > 0 &&
      mediaQueryList.every((query) => {
        const minMatch = /\bmin-width\s*:\s*(\d+(?:\.\d+)?)px\b/i.exec(query);
        return minMatch !== null && Number(minMatch[1]) > maxMobileWidthPx;
      });
    if (!isDesktopOnly) {
      result += css.slice(openBrace + 1, cursor - 1);
    }
    i = cursor;
  }
  return result;
}

function extractRuleBodies(css: string): string[] {
  const bodies: string[] = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open === -1) break;
    const close = css.indexOf('}', open + 1);
    if (close === -1) break;
    bodies.push(css.slice(open + 1, close));
    i = close + 1;
  }
  return bodies;
}

export const ALL_SCENARIOS: readonly EvalScenario[] = [
  pythonCliScenario,
  multiModuleServiceScenario,
  webAppScenario,
];

export function getScenarioById(id: string): EvalScenario {
  const found = ALL_SCENARIOS.find((s) => s.id === id);
  if (!found) {
    throw new Error(`Unknown scenario: ${id}. Available: ${ALL_SCENARIOS.map((s) => s.id).join(', ')}`);
  }
  return found;
}
