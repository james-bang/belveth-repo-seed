import { parseFrontmatterData } from './frontmatter.ts';
import { createRequire } from 'node:module';
import type { ValidateFunction } from 'ajv';
import type AjvCore from 'ajv/dist/core.js';
import { compileAppliesTo } from './document-id.ts';
import type { FrontmatterScope, LintDiagnostic, LintPluginId } from './diagnostics.ts';

const require = createRequire(import.meta.url);

export interface LoadedFrontmatterSchema {
  file: string;
  schema: Record<string, unknown>;
  ruleId?: string;
}

export interface ValidateFrontmatterOptions {
  source?: LintPluginId;
}

export function selectApplicableFrontmatterSchemas(
  entries: readonly ResolvedFrontmatterSchemaEntry[],
  docName: string | undefined,
): LoadedFrontmatterSchema[] {
  const seen = new Set<string>();
  const selected: LoadedFrontmatterSchema[] = [];
  for (const entry of entries) {
    if (entry.enabled === false) continue;
    if (!entry.schema) continue;
    if (!compileAppliesTo(entry.appliesTo).matches(docName)) continue;
    const key = entry.key ?? entry.file;
    if (seen.has(key)) continue;
    seen.add(key);
    selected.push({ file: entry.file, schema: entry.schema });
  }
  return selected;
}

export type FrontmatterSchemaDialect = 'draft-06' | 'draft-07' | '2019-09' | '2020-12';

export const CANONICAL_SCHEMA_DIALECT_URIS: Record<FrontmatterSchemaDialect, string> = {
  'draft-06': 'http://json-schema.org/draft-06/schema#',
  'draft-07': 'http://json-schema.org/draft-07/schema#',
  '2019-09': 'https://json-schema.org/draft/2019-09/schema',
  '2020-12': 'https://json-schema.org/draft/2020-12/schema',
};

export const SUPPORTED_SCHEMA_DIALECTS = Object.keys(
  CANONICAL_SCHEMA_DIALECT_URIS,
) as readonly FrontmatterSchemaDialect[];

export const DEFAULT_SCHEMA_DIALECT: FrontmatterSchemaDialect = 'draft-07';

const DIALECT_BY_NORMALIZED_URI = new Map<string, FrontmatterSchemaDialect>(
  SUPPORTED_SCHEMA_DIALECTS.map((dialect) => [
    normalizeDialectUri(CANONICAL_SCHEMA_DIALECT_URIS[dialect]),
    dialect,
  ]),
);

function normalizeDialectUri(uri: string): string {
  return uri.replace(/^https?:\/\//, '').replace(/#$/, '');
}

export function resolveFrontmatterSchemaDialect(
  schema: Record<string, unknown>,
): FrontmatterSchemaDialect | null {
  const declared = schema.$schema;
  if (declared === undefined) return DEFAULT_SCHEMA_DIALECT;
  if (typeof declared !== 'string') return null;
  return DIALECT_BY_NORMALIZED_URI.get(normalizeDialectUri(declared)) ?? null;
}

export function isSupportedSchemaDialect(schema: Record<string, unknown>): boolean {
  return resolveFrontmatterSchemaDialect(schema) !== null;
}

const ajvByDialect = new Map<FrontmatterSchemaDialect, AjvCore>();

function assertNeverDialect(dialect: never): never {
  throw new Error(`Unhandled FrontmatterSchemaDialect: ${JSON.stringify(dialect as unknown)}`);
}

function getAjv(dialect: FrontmatterSchemaDialect): AjvCore {
  const existing = ajvByDialect.get(dialect);
  if (existing) return existing;
  const options = { allErrors: true, strict: false };
  let created: AjvCore;
  switch (dialect) {
    case '2020-12': {
      const { default: Ajv2020 }: typeof import('ajv/dist/2020.js') = require('ajv/dist/2020.js');
      created = new Ajv2020(options);
      break;
    }
    case '2019-09': {
      const { default: Ajv2019 }: typeof import('ajv/dist/2019.js') = require('ajv/dist/2019.js');
      created = new Ajv2019(options);
      break;
    }
    case 'draft-06':
    case 'draft-07': {
      const { default: Ajv }: typeof import('ajv') = require('ajv');
      created = new Ajv(options);
      break;
    }
    default:
      return assertNeverDialect(dialect);
  }
  const { default: addFormats }: typeof import('ajv-formats') = require('ajv-formats');
  addFormats(created);
  ajvByDialect.set(dialect, created);
  return created;
}

function schemaBodyForAjv(schema: Record<string, unknown>): Record<string, unknown> {
  const { $schema: _declared, ...body } = schema;
  return body;
}

function compileOnDialect(
  dialect: FrontmatterSchemaDialect,
  schema: Record<string, unknown>,
): ValidateFunction {
  const ajv = getAjv(dialect);
  const declaredId = schema.$id;
  if (typeof declaredId === 'string' && declaredId !== '') ajv.removeSchema(declaredId);
  return ajv.compile(schemaBodyForAjv(schema));
}

const compiledByContent = new Map<string, ValidateFunction>();
const COMPILED_CACHE_CAP = 256;

function compileSchema(schema: Record<string, unknown>): ValidateFunction {
  const key = JSON.stringify(schema);
  const cached = compiledByContent.get(key);
  if (cached !== undefined) return cached;
  const dialect = resolveFrontmatterSchemaDialect(schema);
  if (dialect === null) throw new Error(`Unsupported schema dialect: ${String(schema.$schema)}`);
  const compiled = compileOnDialect(dialect, schema);
  if (compiledByContent.size >= COMPILED_CACHE_CAP) compiledByContent.clear();
  compiledByContent.set(key, compiled);
  return compiled;
}

export function frontmatterSchemaCompileError(schema: Record<string, unknown>): string | null {
  try {
    compileSchema(schema);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

const FORMAT_HINTS: Record<string, string> = {
  'date-time':
    'an ISO 8601 datetime with an explicit UTC offset, for example "2026-09-23T00:00:00Z"',
};

function formatHint(params: unknown): string | undefined {
  const name = (params as { format?: unknown }).format;
  return typeof name === 'string' ? FORMAT_HINTS[name] : undefined;
}

function describeActual(value: unknown): string {
  if (value === undefined) return '';
  let rendered: string;
  if (typeof value === 'string') rendered = `"${value}"`;
  else {
    try {
      rendered = JSON.stringify(value) ?? String(value);
    } catch {
      rendered = String(value);
    }
  }
  if (rendered.length > 60) rendered = `${rendered.slice(0, 57)}…`;
  return ` (got ${rendered})`;
}

function topLevelKey(instancePath: string): string | null {
  if (!instancePath.startsWith('/')) return null;
  const segment = instancePath.slice(1).split('/')[0] ?? '';
  if (segment === '') return null;
  return segment.replace(/~1/g, '/').replace(/~0/g, '~');
}

function pointerToDotPath(instancePath: string): string {
  return instancePath
    .split('/')
    .slice(1)
    .map((segment) => segment.replace(/~1/g, '/').replace(/~0/g, '~'))
    .join('.');
}

export function validateFrontmatterSource(
  text: string,
  schemas: readonly LoadedFrontmatterSchema[],
  options?: ValidateFrontmatterOptions,
): LintDiagnostic[] {
  if (schemas.length === 0) return [];
  const source = options?.source ?? 'frontmatter';
  const { data, keyLines } = parseFrontmatterData(text);
  const lines = text.split('\n');
  const lineSpan = (line: number): LintDiagnostic['range'] => ({
    start: { line, character: 0 },
    end: { line, character: lines[line]?.length ?? 0 },
  });

  const diagnostics: LintDiagnostic[] = [];
  for (const { schema, ruleId } of schemas) {
    const validate = compileSchema(schema);
    if (validate(data)) continue;
    for (const error of validate.errors ?? []) {
      const keyword = error.keyword;
      if (keyword === 'if') continue;
      let line = 0;
      let message: string;
      let frontmatterScope: FrontmatterScope = 'invalid';
      let frontmatterProperty: string | undefined;
      if (keyword === 'maxProperties' && error.instancePath === '') {
        message = 'This document must not have frontmatter';
      } else if (keyword === 'required' && error.instancePath === '') {
        const missing = String(
          (error.params as { missingProperty?: unknown }).missingProperty ?? '',
        );
        message = `Frontmatter property "${missing}" is required`;
        frontmatterScope = 'missing';
        if (missing !== '') frontmatterProperty = missing;
      } else if (error.instancePath === '') {
        message = `Frontmatter ${error.message ?? `violates "${keyword}"`}`;
      } else {
        const anchorKey = topLevelKey(error.instancePath);
        if (anchorKey !== null) {
          line = keyLines.get(anchorKey) ?? 0;
        }
        const path = pointerToDotPath(error.instancePath);
        const actual = anchorKey !== null && path === anchorKey ? data[anchorKey] : undefined;
        if (keyword === 'enum') {
          const allowed = (error.params as { allowedValues?: unknown[] }).allowedValues ?? [];
          message = `Frontmatter property "${path}" must be one of: ${allowed.map(String).join(', ')}${describeActual(actual)}`;
        } else if (keyword === 'format' && formatHint(error.params) !== undefined) {
          const name = (error.params as { format?: unknown }).format;
          message = `Frontmatter property "${path}" must be ${formatHint(error.params)} (format "${String(name)}")${describeActual(actual)}`;
        } else {
          message = `Frontmatter property "${path}" ${error.message ?? `violates "${keyword}"`}`;
        }
      }
      diagnostics.push({
        range: lineSpan(line),
        severity: 'warning',
        source,
        code: ruleId ?? keyword,
        message,
        frontmatterScope,
        ...(frontmatterProperty === undefined ? {} : { frontmatterProperty }),
      });
    }
  }
  return diagnostics;
}

export interface FrontmatterSchemaMapping {
  appliesTo?: string | string[];
  file: string;
  enabled?: boolean;
}

export interface ResolvedFrontmatterSchemaEntry extends FrontmatterSchemaMapping {
  key?: string;
  schema?: Record<string, unknown>;
}
