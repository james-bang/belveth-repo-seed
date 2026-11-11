export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  source: string;
  code: string;
  severity: string;
  message: string;
}

export const LINT_PLUGIN_IDS = ['markdownlint', 'frontmatter', 'okf'] as const;
export type LintPluginId = (typeof LINT_PLUGIN_IDS)[number];

export type LintSeverity = 'error' | 'warning' | 'info' | 'hint';

export interface LintPosition {
  line: number;
  character: number;
}

export interface LintRange {
  start: LintPosition;
  end: LintPosition;
}

export interface LintTextEdit {
  range: LintRange;
  newText: string;
}

export const FRONTMATTER_SCOPES = ['missing', 'invalid'] as const;
export type FrontmatterScope = (typeof FRONTMATTER_SCOPES)[number];

export interface LintDiagnostic {
  range: LintRange;
  severity: LintSeverity;
  source: LintPluginId;
  code: string;
  message: string;
  fixes?: LintTextEdit[];
  frontmatterScope?: FrontmatterScope;
  frontmatterProperty?: string;
}
