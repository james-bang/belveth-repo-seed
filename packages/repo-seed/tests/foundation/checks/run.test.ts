import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { runChecks } from '../../../src/foundation/checks/run.ts';
import type { Result } from '../../../src/foundation/diagnostics/result.ts';

test('selected callbacks continue after failure and nested aggregation retains coverage and findings', () => {
  const called: number[] = [];
  const finding: Result = { status: 'findings', failures: [], files: ['b.md', 'a.md'], ran: ['rule'], output: ['first'], diagnostics: [
    { file: 'a.md', line: 3, column: 2, source: 'test', code: 'example', severity: 'warning', message: 'finding' },
  ] };
  const result = runChecks([() => runChecks([
    () => { called.push(1); return finding; },
    () => { called.push(2); throw new Error('execution failed'); },
    () => { called.push(3); return { status: 'passed', failures: [], files: ['a.md', 'c.md'], ran: ['rule', 'last'], output: ['last'] }; },
  ])]);
  assert.deepEqual(called, [1, 2, 3]);
  assert.equal(result.status, 'failed');
  assert.deepEqual(result.failures, [{ message: 'execution failed' }]);
  assert.deepEqual(result.diagnostics, finding.diagnostics);
  assert.deepEqual(result.files, ['a.md', 'b.md', 'c.md']);
  assert.equal(result.fileCount, 3);
  assert.deepEqual(result.ran, ['rule', 'last']);
  assert.deepEqual(result.output, ['first', 'last']);
});
