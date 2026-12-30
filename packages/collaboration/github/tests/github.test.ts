import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeHost } from '../../../core/adoption/src/index.ts';
import { checkPrTemplate } from '../src/index.ts';

describe('@belveth/seed-collaboration-github', () => {
  it('checks presence and verification section of .github/pull_request_template.md', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-gh-'));
    try {
      const profile = probeHost(dir, { bundles: ['oss-release'], packages: ['collaboration/github'] });
      expect(checkPrTemplate({ repoRoot: dir, profile }).status).toBe('findings');

      mkdirSync(join(dir, '.github'), { recursive: true });
      writeFileSync(join(dir, '.github/pull_request_template.md'), '## Summary\nDone.\n');
      const noVerify = checkPrTemplate({ repoRoot: dir, profile });
      expect(noVerify.status).toBe('findings');
      expect(noVerify.diagnostics[0]?.code).toBe('github/pr-template-missing-verification');

      writeFileSync(join(dir, '.github/pull_request_template.md'), '## Summary\n\n## Verification\n- ran tests\n');
      expect(checkPrTemplate({ repoRoot: dir, profile }).status).toBe('passed');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
