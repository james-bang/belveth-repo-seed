import type { RefinementCtx, ZodRawShape } from 'zod';
import type { Result } from './result.ts';

export interface HostConfig extends Record<string, unknown> {
  checks: string[];
  docs?: unknown;
  i18n?: unknown;
}

export interface ModuleDefinition {
  id: string;
  config?: {
    fields: ZodRawShape;
    pack?: string;
    refine?(config: HostConfig, context: RefinementCtx): void;
    defaults?: Record<string, unknown>;
    validate(root: string, config: HostConfig, readOnly: boolean): void;
  };
  checks?(root: string, config: HostConfig, target?: string, base?: string): {
    applicable: boolean;
    operations: (() => Result)[];
  };
}
