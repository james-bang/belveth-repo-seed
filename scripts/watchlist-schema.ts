import { z } from 'zod';

export const GitShaSchema = z.string().regex(/^[0-9a-f]{40}$/, 'Expected 40-char lowercase Git SHA');

export const PackageIdSchema = z
  .string()
  .regex(/^[a-z0-9-]+\/[a-z0-9-]+$/, 'Expected two-level package id "<group>/<pkg>"');

export const RelPathSchema = z
  .string()
  .min(1)
  .refine((value) => !value.startsWith('/') && !value.split('/').includes('..'), 'Expected clean repo-relative path');

export const PackageEntrySchema = z.object({
  id: PackageIdSchema,
  default: z.boolean(),
  status: z.enum(['planned', 'implemented']),
  synced_sha: GitShaSchema.nullable(),
  summary: z.string().min(1),
});

export const TrackedDispositionSchema = z.discriminatedUnion('disposition', [
  z.object({
    disposition: z.literal('track'),
    package: PackageIdSchema,
    note: z.string().optional(),
  }),
  z.object({
    disposition: z.literal('skip'),
    reason: z.string().min(1),
  }),
]);

export const InstructionWatchSchema = z
  .object({
    path: RelPathSchema,
  })
  .and(TrackedDispositionSchema);

export const SkillWatchSchema = z
  .object({
    upstream_name: z.string().min(1),
    path: RelPathSchema,
    seed_name: z
      .string()
      .regex(/^seed-[a-z0-9-]+$/, 'Skill names must use the seed-<dsh-suffix> convention')
      .optional(),
    transitive_sources: z.array(RelPathSchema).default([]),
  })
  .and(TrackedDispositionSchema)
  .refine((entry) => entry.disposition === 'skip' || entry.seed_name !== undefined, {
    message: 'Tracked skills must declare seed_name with the seed- prefix',
  });

export const TemplateWatchSchema = z
  .object({
    name: z.string().min(1),
    path: RelPathSchema,
  })
  .and(TrackedDispositionSchema);

export const HookStageWatchSchema = z
  .object({
    stage: z.enum(['pre-commit', 'pre-merge-commit', 'pre-push']),
    path: z.literal('lefthook.yml'),
    tracked_jobs: z.array(z.string()).default([]),
    skipped_jobs: z.array(z.string()).default([]),
  })
  .and(TrackedDispositionSchema);

export const GateModeWatchSchema = z
  .object({
    mode: z.string().min(1),
    source: z.literal('scripts/run-gates.ts'),
  })
  .and(TrackedDispositionSchema);

export const CheckIdWatchSchema = z
  .object({
    id: z.string().min(1),
    source: z.literal('scripts/run-gates.ts'),
  })
  .and(TrackedDispositionSchema);

export const WorkflowWatchSchema = z
  .object({
    name: z.string().min(1),
    path: RelPathSchema,
  })
  .and(TrackedDispositionSchema);

export const SupplementaryRouteSchema = z
  .object({
    pattern: z.string().min(1),
  })
  .and(TrackedDispositionSchema);

export const DshWatchlistSchema = z
  .object({
    schema_version: z.literal(1),
    upstream_repo: z.literal('deepseek-ai/deepseek-harness'),
    baseline_sha: GitShaSchema,
    follow_markdown_links: z.boolean().default(true),
    packages: z.array(PackageEntrySchema).min(1),
    instructions: z.array(InstructionWatchSchema).min(1),
    skills: z.array(SkillWatchSchema).min(1),
    templates: z.array(TemplateWatchSchema).min(1),
    hooks: z.array(HookStageWatchSchema).min(1),
    gate_modes: z.array(GateModeWatchSchema).min(1),
    check_ids: z.array(CheckIdWatchSchema).min(1),
    workflows: z.array(WorkflowWatchSchema).min(1),
    supplementary_routes: z.array(SupplementaryRouteSchema).default([]),
  })
  .superRefine((watchlist, ctx) => {
    const packageIds = new Set<string>();
    for (const pkg of watchlist.packages) {
      if (packageIds.has(pkg.id)) {
        ctx.addIssue({ code: 'custom', message: `Duplicate package id: ${pkg.id}` });
      }
      packageIds.add(pkg.id);
    }

    const assertValidOwner = (entry: { disposition: 'track' | 'skip'; package?: string }, label: string) => {
      if (entry.disposition === 'track' && (!entry.package || !packageIds.has(entry.package))) {
        ctx.addIssue({ code: 'custom', message: `${label} references unknown package: ${String(entry.package)}` });
      }
    };

    const assertUnique = (values: readonly string[], kind: string) => {
      const seen = new Set<string>();
      for (const value of values) {
        if (seen.has(value)) {
          ctx.addIssue({ code: 'custom', message: `Duplicate ${kind}: ${value}` });
        }
        seen.add(value);
      }
    };

    assertUnique(watchlist.instructions.map((e) => e.path), 'instruction path');
    assertUnique(watchlist.skills.map((e) => e.upstream_name), 'skill name');
    assertUnique(watchlist.skills.map((e) => e.path), 'skill path');
    assertUnique(watchlist.templates.map((e) => e.path), 'template path');
    assertUnique(watchlist.hooks.map((e) => e.stage), 'hook stage');
    assertUnique(watchlist.gate_modes.map((e) => e.mode), 'gate mode');
    assertUnique(watchlist.check_ids.map((e) => e.id), 'check id');
    assertUnique(watchlist.workflows.map((e) => e.path), 'workflow path');

    for (const item of watchlist.instructions) assertValidOwner(item, `instruction ${item.path}`);
    for (const item of watchlist.skills) assertValidOwner(item, `skill ${item.upstream_name}`);
    for (const item of watchlist.templates) assertValidOwner(item, `template ${item.path}`);
    for (const item of watchlist.hooks) assertValidOwner(item, `hook ${item.stage}`);
    for (const item of watchlist.gate_modes) assertValidOwner(item, `gate_mode ${item.mode}`);
    for (const item of watchlist.check_ids) assertValidOwner(item, `check_id ${item.id}`);
    for (const item of watchlist.workflows) assertValidOwner(item, `workflow ${item.path}`);
    for (const item of watchlist.supplementary_routes) assertValidOwner(item, `supplementary_route ${item.pattern}`);
  });

export type DshWatchlist = z.infer<typeof DshWatchlistSchema>;
