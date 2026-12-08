export interface AgentEntry {
  path: 'AGENTS.md';
  action: 'create' | 'append' | 'preserve' | 'skip' | 'review';
  written: boolean;
  diff?: string;
  reason?: string;
}
export interface InitGuidance {
  project: string;
  checks: readonly string[];
  rootInstructions: { path: string; snippet: string };
  nextSteps: {
    prepare: string[];
    modules: { id: string; steps: string[] }[];
    finish: string[];
  };
}
export interface ResourceComparison {
  project: string;
  version: string;
  checks: readonly string[];
  entries: { path: string; source: string; target: string; state: 'same' | 'missing' | 'different'; diff?: string }[];
  customInputs: { kind: string; path: string }[];
}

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
  files?: string[];
  output?: string[];
  entries?: { path: string; action: 'create' | 'preserve' | 'created'; kind: 'file' }[];
  guidance?: InitGuidance;
  resources?: ResourceComparison;
  agentEntry?: AgentEntry;
}

/** Preserve domain diagnostics and actual coverage without printing from checks. */
export function checkResult(source: string, files: string[], errors: string[] = [], output: string[] = [], code = errors.length ? 1 : 0): Result {
  return {
    status: code === 2 ? 'failed' : code === 1 ? 'findings' : 'passed',
    failures: code === 2 ? errors.map(message => ({ message })) : [],
    diagnostics: code === 1 ? errors.map(message => ({ file: '.', line: 1, column: 1, source, code: 'invalid', severity: 'error', message })) : [],
    files, fileCount: files.length, ran: [source], output,
  };
}
