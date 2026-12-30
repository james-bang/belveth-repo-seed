import type { HostLockfile, HostProfile } from './schema.ts';

export type OwnershipZone = 'managed' | 'slotted' | 'host-owned';

export type SeedArtifact =
  | {
      readonly zone: 'managed';
      readonly path: string;
      readonly content: string;
      readonly localExtension?: string;
    }
  | {
      readonly zone: 'slotted';
      readonly path: string;
      readonly markerId: string;
      readonly content: string;
      readonly createHeader?: string;
    }
  | {
      readonly zone: 'host-owned';
      readonly path: string;
      readonly content: string;
      readonly skipIfExistsHome?: 'docs' | 'decisions' | 'postmortem';
    };

export interface CheckDiagnostic {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly code: string;
  readonly message: string;
}

export interface SeedCheckResult {
  readonly checkId: string;
  readonly status: 'passed' | 'findings' | 'skipped';
  readonly filesChecked: number;
  readonly diagnostics: readonly CheckDiagnostic[];
  readonly summary?: string;
}

export interface CheckContext {
  readonly repoRoot: string;
  readonly profile: HostProfile;
  readonly targetPath?: string;
  readonly baseCommit?: string;
  readonly cached?: boolean;
}

export interface SeedCheck {
  readonly id: string;
  readonly run: (ctx: CheckContext) => SeedCheckResult;
}

export interface RenderContext {
  readonly repoRoot: string;
  readonly profile: HostProfile;
  readonly enabledPackages: ReadonlySet<string>;
}

export type HookStage = 'pre-commit' | 'pre-merge-commit' | 'pre-push';

export interface HookContribution {
  readonly id: string;
  readonly stage: HookStage;
  readonly name: string;
  readonly command: string;
  readonly glob?: string;
  readonly alwaysRun?: boolean;
  readonly description: string;
}

export interface CiStepContribution {
  readonly id: string;
  readonly name: string;
  readonly run: string;
  readonly description: string;
}

export interface SeedPackage {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly default: boolean;
  readonly upstreamSyncedSha: string;
  readonly render: (ctx: RenderContext) => readonly SeedArtifact[];
  readonly checks?: readonly SeedCheck[];
  readonly hooks?: readonly HookContribution[];
  readonly ciSteps?: readonly CiStepContribution[];
}

export interface SeedBundle {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly packages: readonly string[];
  readonly options?: Partial<HostProfile['options']>;
}

export type PlannedFileOp =
  | { readonly action: 'create'; readonly path: string; readonly zone: OwnershipZone; readonly packageId: string; readonly content: string; readonly markerId?: string; readonly baseSha256: string }
  | { readonly action: 'update'; readonly path: string; readonly zone: 'managed'; readonly packageId: string; readonly content: string; readonly baseSha256: string }
  | { readonly action: 'update-slot'; readonly path: string; readonly zone: 'slotted'; readonly packageId: string; readonly markerId: string; readonly content: string; readonly baseSha256: string }
  | { readonly action: 'preserve'; readonly path: string; readonly zone: OwnershipZone; readonly packageId: string; readonly reason: string; readonly markerId?: string; readonly baseSha256: string }
  | { readonly action: 'conflict'; readonly path: string; readonly zone: 'managed' | 'slotted'; readonly packageId: string; readonly reason: string; readonly markerId?: string; readonly baseSha256: string }
  | { readonly action: 'symlink'; readonly path: string; readonly target: string; readonly packageId: string }
  | { readonly action: 'advisory'; readonly path: string; readonly packageId: string; readonly message: string };

export interface AdoptionPlan {
  readonly mode: 'init' | 'upgrade';
  readonly profile: HostProfile;
  readonly operations: readonly PlannedFileOp[];
  readonly nextLockfile: HostLockfile;
  readonly hasConflicts: boolean;
}

export interface DoctorIssue {
  readonly severity: 'error' | 'warning';
  readonly code: string;
  readonly path?: string;
  readonly message: string;
}

export interface DoctorReport {
  readonly ok: boolean;
  readonly issues: readonly DoctorIssue[];
}
