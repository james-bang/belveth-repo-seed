export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  source: string;
  code: string;
  severity: string;
  message: string;
}
export interface Failure { message: string; path?: string; base?: 'project' | 'content' }
export function message(error: unknown): string { return error instanceof Error ? error.message : String(error); }
export interface Result {
  status: 'passed' | 'findings' | 'failed';
  failures: Failure[];
  diagnostics?: Diagnostic[];
  fileCount?: number;
  ran?: string[];
  dryRun?: boolean;
  entries?: { path: string; action: 'create' | 'preserve' | 'created'; kind: 'file' | 'skill' }[];
}
