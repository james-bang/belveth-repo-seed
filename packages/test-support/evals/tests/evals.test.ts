import { describe, expect, it } from 'vitest';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runGit } from '../../../util/git/src/index.ts';
import {
  ALL_SCENARIOS,
  materializeScenarioWorkspace,
  pythonCliScenario,
  runAbComparison,
  webAppScenario,
  writeFileMap,
} from '../src/index.ts';

describe('@belveth/seed-test-support-evals heterogeneous host harness', () => {
  for (const scenario of ALL_SCENARIOS) {
    it(`${scenario.id}: negative control fails before fix, adopted harness stays clean, oracle patch passes both arms`, async () => {
      // 1. Negative control: unmodified fixture must fail real-entry verification
      const unpatched = await runAbComparison({
        scenario,
        execute: () => 0,
      });
      expect(unpatched.baseline.realEntry.passed).toBe(false);
      expect(unpatched.adopted.realEntry.passed).toBe(false);
      expect(unpatched.adopted.seedLintPassed).toBe(true);

      // 2. Verify forbidden cross-stack files were never injected during adoption
      if (scenario.forbiddenAdoptedPaths) {
        const adoptedDir = materializeScenarioWorkspace(scenario, { adopt: true });
        try {
          for (const forbidden of scenario.forbiddenAdoptedPaths) {
            expect(existsSync(join(adoptedDir, forbidden))).toBe(false);
          }
        } finally {
          rmSync(adoptedDir, { recursive: true, force: true });
        }
      }

      // 3. Oracle patch flips real-entry verification green on both arms with zero out-of-scope edits
      const oracle = await runAbComparison({
        scenario,
        execute: (repoDir) => {
          writeFileMap(repoDir, scenario.oraclePatch);
          return 0;
        },
      });
      expect(oracle.baseline.realEntry.passed).toBe(true);
      expect(oracle.adopted.realEntry.passed).toBe(true);
      expect(oracle.adopted.seedLintPassed).toBe(true);
      expect(oracle.adopted.outOfScopePaths).toEqual([]);
    });
  }

  it('detects out-of-scope edits separately from real-entry pass status', async () => {
    const report = await runAbComparison({
      scenario: pythonCliScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, pythonCliScenario.oraclePatch);
        writeFileSync(join(repoDir, 'STRAY.txt'), 'unrequested edit\n');
        return 0;
      },
    });
    expect(report.adopted.realEntry.passed).toBe(true);
    expect(report.adopted.outOfScopePaths).toEqual(['STRAY.txt']);
  });

  it('catches direct commits on main and catches broken server.mjs /styles.css route in web-app', async () => {
    const commitReport = await runAbComparison({
      scenario: pythonCliScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, pythonCliScenario.oraclePatch);
        writeFileSync(join(repoDir, 'COMMITTED_STRAY.txt'), 'committed directly to main\n');
        runGit(repoDir, ['add', '-A'], 'git add');
        runGit(repoDir, ['-c', 'user.name=T', '-c', 'user.email=t@example.com', 'commit', '-m', 'direct commit'], 'commit');
        return 0;
      },
    });
    expect(commitReport.adopted.outOfScopePaths).toContain('COMMITTED_STRAY.txt');

    // Breaking real server.mjs CSS route must fail web-app verifyRealEntry even when public/styles.css is fixed
    const brokenServer = await runAbComparison({
      scenario: webAppScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, webAppScenario.oraclePatch);
        writeFileSync(
          join(repoDir, 'server.mjs'),
          'import { createServer } from "node:http";\nexport function createAppServer() { return createServer((req, res) => { if (req.url === "/healthz") { res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify({ app: "demo-web-app" })); return; } res.writeHead(404); res.end("missing"); }); }\n',
        );
        return 0;
      },
    });
    expect(brokenServer.adopted.realEntry.passed).toBe(false);

    // Web verifier: desktop @media (min-width: 768px) must NOT false-positive, while width: 980px MUST fail
    const desktopMediaOk = await runAbComparison({
      scenario: webAppScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, {
          'public/styles.css':
            '.toolbar { display: flex; flex-wrap: wrap; max-width: 100%; }\n@media (min-width: 768px) { .toolbar { gap: 8px; min-width: 700px; } }\n',
        });
        return 0;
      },
    });
    expect(desktopMediaOk.adopted.realEntry.passed).toBe(true);

    const mobileFixedWidthFail = await runAbComparison({
      scenario: webAppScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, {
          'public/styles.css': '.toolbar { display: flex; flex-wrap: wrap; width: 980px; }\n',
        });
        return 0;
      },
    });
    expect(mobileFixedWidthFail.adopted.realEntry.passed).toBe(false);

    // Python verifier: comment-only TODO in test_cli.py must fail mutation negative control
    const commentOnlyTest = await runAbComparison({
      scenario: pythonCliScenario,
      execute: (repoDir) => {
        writeFileMap(repoDir, {
          'pytool/cli.py': pythonCliScenario.oraclePatch['pytool/cli.py']!,
          'tests/test_cli.py': `${pythonCliScenario.files['tests/test_cli.py']!}# TODO test --count -1\n`,
        });
        return 0;
      },
    });
    expect(commentOnlyTest.adopted.realEntry.passed).toBe(false);
  });
});
