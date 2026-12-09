import type { Command } from 'commander';
import type { RefinementCtx, ZodRawShape } from 'zod';
import type { ResourceComparison, Result } from './result.ts';

export interface HostConfig extends Record<string, unknown> {
  checks: string[];
  docs?: unknown;
  i18n?: unknown;
}

export interface ResourceProjection {
  files: Map<string, Buffer>;
  comparable: Map<string, string>;
  documentPatterns?: string[];
}

export interface CommandContext {
  packageRoot: string;
  rootOf(command: Command, git?: boolean, gitContext?: 'inherit'): string;
  config(root: string): HostConfig;
  output(result: Result, errorsToStderr?: boolean): void;
}

export interface ModuleDefinition {
  commands?(program: Command, context: CommandContext): void;
  /** Package-relative rule trees and their adopted host paths. */
  materials?: { source: string; destination: string }[];
  assets?(packageRoot: string, config: HostConfig): ResourceProjection;
  pairsRootEntry?(config: HostConfig): boolean;
  resourceDiffInputs?(root: string, config: HostConfig): ResourceComparison['customInputs'];
  bootstrap?(root: string): Map<string, Buffer>;
  entry?(root: string, packageRoot: string, config: HostConfig, command: string): { snippet: string; steps: string[] };

  id: string;
  config?: {
    fields: ZodRawShape;
    pack?: string;
    refine?(config: HostConfig, context: RefinementCtx): void;
    defaults?: Record<string, unknown>;
    initialDefaults?(fresh: boolean, documentPatterns: readonly string[]): Record<string, unknown>;
    validate?(root: string, config: HostConfig, readOnly: boolean): void;
    validateInit?(config: HostConfig, root: string): void;
  };
  checks?(root: string, config: HostConfig, target?: string, base?: string): {
    applicable: boolean;
    operations: (() => Result)[];
  };
}
