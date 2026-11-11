import { message, type Result } from '../diagnostics/result.ts';

/** Execute selected ordinary calls independently, retaining diagnostics and actual coverage. */
export function runChecks(operations: Iterable<() => Result>): Result {
  const result: Result = { status: 'passed', failures: [], diagnostics: [], ran: [], files: [], output: [] };
  const collect = (operation: () => Result) => {
    try {
      const current = operation();
      result.failures.push(...current.failures);
      result.diagnostics!.push(...current.diagnostics ?? []);
      result.ran!.push(...current.ran ?? []);
      result.files!.push(...current.files ?? []);
      result.output!.push(...current.output ?? []);
      if (current.status === 'failed' || current.status === 'findings' && result.status === 'passed') result.status = current.status;
    } catch (error) { result.status = 'failed'; result.failures.push({ message: message(error) }); }
  };
  for (const operation of operations) collect(operation);
  result.files = [...new Set(result.files)].sort();
  result.fileCount = result.files.length;
  result.ran = [...new Set(result.ran)];
  return result;
}
