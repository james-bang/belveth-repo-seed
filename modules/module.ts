import type { Command } from 'commander';
import type { RefinementCtx, ZodRawShape } from 'zod';
import type { Result } from './result.ts';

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
  rootOf(command: Command, git?: boolean): string;
  config(root: string): HostConfig;
  output(result: Result): void;
}

export interface ModuleDefinition {
  commands?(program: Command, context: CommandContext): void;
  /** Package-relative rule trees and their adopted host paths. */
  materials?: { source: string; destination: string }[];
  assets?(packageRoot: string, config: HostConfig): ResourceProjection;
  bootstrap?(root: string): Map<string, Buffer>;
  entry?(root: string, packageRoot: string, config: HostConfig, command: string): { snippet: string; task: string };

  id: string;
  sharedMethods?: boolean;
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
