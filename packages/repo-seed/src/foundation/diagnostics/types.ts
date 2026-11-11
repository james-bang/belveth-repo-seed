export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  source: string;
  code: string;
  severity: string;
  message: string;
}
