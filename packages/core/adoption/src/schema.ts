import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { z } from 'zod';

export const CONFIG_PATH = '.agents/repo-seed.yml';
export const LOCKFILE_PATH = '.agents/repo-seed.lock.json';

export const StackSchema = z.enum(['typescript', 'python', 'rust', 'go', 'cpp', 'generic']);
export const TopologySchema = z.enum(['single-package', 'multi-module', 'monorepo']);
export const AppKindSchema = z.enum(['cli', 'library', 'service', 'web-ui']);
export const AgentClientSchema = z.enum(['claude-code', 'codex', 'cursor', 'dsh', 'generic']);

export const CommandBindingSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('configured'),
    cmd: z.string().min(1),
  }),
  z.object({
    status: z.literal('unconfigured'),
    reason: z.string().min(1),
  }),
]);

export const BudgetRuleSchema = z.object({
  path: z.string().min(1),
  target: z.number().int().positive(),
  ceiling: z.number().int().positive(),
  unit: z.enum(['tokens_approx', 'words', 'chars']).default('tokens_approx'),
}).refine((entry) => entry.target <= entry.ceiling, {
  message: 'Budget target must be less than or equal to ceiling',
});

export const HostProfileSchema = z.object({
  schema_version: z.literal(2),
  host: z.object({
    stack: z.array(StackSchema).min(1),
    topology: TopologySchema,
    app_kind: z.array(AppKindSchema).min(1),
    default_branch: z.string().min(1).default('main'),
    clients: z.array(AgentClientSchema).min(1).default(['claude-code', 'codex']),
    commands: z.object({
      install: CommandBindingSchema,
      lint: CommandBindingSchema,
      test_unit: CommandBindingSchema,
      verify_entry: CommandBindingSchema,
    }),
    existing_homes: z.object({
      docs: z.string().min(1).optional(),
      docs_guide: z.string().min(1).optional(),
      decisions: z.string().min(1).optional(),
      postmortem: z.string().min(1).optional(),
      guidelines: z.string().min(1).optional(),
      defensive_patterns: z.string().min(1).optional(),
      testing: z.string().min(1).optional(),
      development: z.string().min(1).optional(),
      workspace: z.string().min(1).optional(),
      hooks: z.enum(['pre-commit', 'lefthook', 'husky', 'none']).default('none'),
    }),
  }),
  bundles: z.array(z.string().min(1)).default(['default']),
  packages: z.array(z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/)).min(1),
  options: z.object({
    public_content: z.boolean().default(false),
    notes_mode: z.enum(['agents-notes', 'existing-adr']).default('agents-notes'),
  }).default({ public_content: false, notes_mode: 'agents-notes' }),
  checks: z.object({
    docs_include: z.array(z.string()).default(['README*.md', 'AGENTS.md', 'docs/**/*.md', '.agents/**/*.md']),
    docs_ignore: z.array(z.string()).default([
      '.agents/notes/archived/**',
      '**/node_modules/**',
      'externals/**',
      'vendor/**',
    ]),
    budgets: z.array(BudgetRuleSchema).default([
      { path: 'AGENTS.md', target: 1600, ceiling: 2000, unit: 'tokens_approx' },
    ]),
  }).default({
    docs_include: ['README*.md', 'AGENTS.md', 'docs/**/*.md', '.agents/**/*.md'],
    docs_ignore: ['.agents/notes/archived/**', '**/node_modules/**', 'externals/**', 'vendor/**'],
    budgets: [{ path: 'AGENTS.md', target: 1600, ceiling: 2000, unit: 'tokens_approx' }],
  }),
});

export type HostProfile = z.infer<typeof HostProfileSchema>;
export type CommandBinding = z.infer<typeof CommandBindingSchema>;

export const LockedArtifactSchema = z.object({
  path: z.string().min(1),
  package_id: z.string().min(1),
  zone: z.enum(['managed', 'slotted', 'host-owned']),
  marker_id: z.string().optional(),
  base_sha256: z.string().regex(/^[0-9a-f]{64}$/),
});

export const HostLockfileSchema = z.object({
  lock_version: z.literal(2),
  seed_version: z.string().min(1),
  packages_synced: z.record(z.string(), z.string()),
  artifacts: z.array(LockedArtifactSchema),
});

export type HostLockfile = z.infer<typeof HostLockfileSchema>;

export function readHostProfile(repoRoot: string): HostProfile | undefined {
  const fullPath = resolve(repoRoot, CONFIG_PATH);
  if (!existsSync(fullPath)) return undefined;
  const raw: unknown = parseYaml(readFileSync(fullPath, 'utf8'));
  return HostProfileSchema.parse(raw);
}

export function readHostLockfile(repoRoot: string): HostLockfile | undefined {
  const fullPath = resolve(repoRoot, LOCKFILE_PATH);
  if (!existsSync(fullPath)) return undefined;
  const raw: unknown = JSON.parse(readFileSync(fullPath, 'utf8'));
  return HostLockfileSchema.parse(raw);
}

export function serializeHostProfile(profile: HostProfile): string {
  return stringifyYaml(profile, { lineWidth: 120 });
}

export function formatCommandSlot(binding: CommandBinding, slotName: string): string {
  return binding.status === 'configured'
    ? `\`${binding.cmd}\``
    : `<UNCONFIGURED: set host.commands.${slotName} in ${CONFIG_PATH}>`;
}
