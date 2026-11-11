import picomatch from 'picomatch';

export const SUPPORTED_DOC_EXTENSIONS = ['.mdx', '.md'] as const;

export type DocExtension = (typeof SUPPORTED_DOC_EXTENSIONS)[number];

export const DEFAULT_DOC_EXTENSION: DocExtension = '.md';


type PathMatcher = (path: string) => boolean;

type SuspiciousAppliesToReason = 'trailing-slash' | 'leading-slash' | 'doc-extension';

interface SuspiciousAppliesToPattern {
  pattern: string;
  reason: SuspiciousAppliesToReason;
}

interface InvalidAppliesToPattern {
  pattern: string;
  detail: string;
}

export interface CompiledAppliesTo {
  invalidPatterns: InvalidAppliesToPattern[];
  suspiciousPatterns: SuspiciousAppliesToPattern[];
  matches(docName: string | undefined): boolean;
}

function normalizeDocPath(docName: string): string {
  let path = docName.replace(/\\/g, '/');
  while (path.startsWith('./')) path = path.slice(2);
  const lower = path.toLowerCase();
  for (const ext of SUPPORTED_DOC_EXTENSIONS) {
    if (lower.endsWith(ext)) return path.slice(0, -ext.length);
  }
  return path;
}

export function compileAppliesTo(appliesTo: string | string[] | undefined): CompiledAppliesTo {
  const raw = appliesTo === undefined ? [] : Array.isArray(appliesTo) ? appliesTo : [appliesTo];
  const authored = raw.map((pattern) => pattern.trim()).filter((pattern) => pattern.length > 0);

  const invalidPatterns: InvalidAppliesToPattern[] = [];
  const suspiciousPatterns: SuspiciousAppliesToPattern[] = [];
  const positiveMatchers: PathMatcher[] = [];
  const negationMatchers: PathMatcher[] = [];
  let authoredPositiveCount = 0;

  for (const pattern of authored) {
    const negated = pattern.startsWith('!');
    const body = negated ? pattern.slice(1) : pattern;
    if (!negated) authoredPositiveCount += 1;
    if (body.length === 0) {
      invalidPatterns.push({ pattern, detail: 'empty pattern' });
      continue;
    }
    try {
      const matcher = picomatch(body, { dot: true, strictBrackets: true });
      (negated ? negationMatchers : positiveMatchers).push(matcher);
    } catch (err) {
      invalidPatterns.push({
        pattern,
        detail: err instanceof Error ? err.message : String(err),
      });
      continue;
    }
    if (body.endsWith('/')) {
      suspiciousPatterns.push({ pattern, reason: 'trailing-slash' });
    } else if (body.startsWith('/')) {
      suspiciousPatterns.push({ pattern, reason: 'leading-slash' });
    } else {
      const lower = body.toLowerCase();
      if (SUPPORTED_DOC_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
        suspiciousPatterns.push({ pattern, reason: 'doc-extension' });
      }
    }
  }

  const implicitAll = authoredPositiveCount === 0;

  return {
    invalidPatterns,
    suspiciousPatterns,
    matches(docName) {
      if (docName === undefined || docName === '') return false;
      const path = normalizeDocPath(docName);
      if (path === '') return false;
      const positive = implicitAll || positiveMatchers.some((matcher) => matcher(path));
      if (!positive) return false;
      return !negationMatchers.some((matcher) => matcher(path));
    },
  };
}
