import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  CONFIG_PATH,
  LOCKFILE_PATH,
  serializeHostProfile,
  type HostLockfile,
  type HostProfile,
} from './schema.ts';
import type {
  AdoptionPlan,
  DoctorIssue,
  DoctorReport,
  PlannedFileOp,
  SeedPackage,
} from './types.ts';

export function sha256(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex');
}

function markerStart(markerId: string): string {
  return `<!-- repo-seed:${markerId}:start -->`;
}

function markerEnd(markerId: string): string {
  return `<!-- repo-seed:${markerId}:end -->`;
}

export function upsertMarkedBlock(
  existingContent: string | undefined,
  markerId: string,
  innerBlock: string,
  createHeader = '# AGENTS.md\n\n',
): string {
  const start = markerStart(markerId);
  const end = markerEnd(markerId);
  const block = `${start}\n${innerBlock.trimEnd()}\n${end}`;

  if (existingContent === undefined) {
    return `${createHeader}${block}\n`;
  }

  const startIdx = existingContent.indexOf(start);
  const endIdx = existingContent.indexOf(end);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = existingContent.slice(0, startIdx);
    const after = existingContent.slice(endIdx + end.length);
    return `${before}${block}${after}`;
  }

  const separator = existingContent.endsWith('\n\n')
    ? ''
    : existingContent.endsWith('\n')
      ? '\n'
      : '\n\n';
  return `${existingContent}${separator}${block}\n`;
}

function readExisting(repoRoot: string, relPath: string): string | undefined {
  const full = resolve(repoRoot, relPath);
  if (!existsSync(full)) return undefined;
  return readFileSync(full, 'utf8');
}

export function planAdoption(options: {
  readonly repoRoot: string;
  readonly seedVersion: string;
  readonly profile: HostProfile;
  readonly lockfile?: HostLockfile;
  readonly packages: readonly SeedPackage[];
  readonly mode: 'init' | 'upgrade';
  readonly advise?: boolean;
}): AdoptionPlan {
  const { repoRoot, seedVersion, profile, lockfile, packages, mode, advise = false } = options;
  const enabledSet = new Set(profile.packages);
  const activePackages = packages.filter((pkg) => enabledSet.has(pkg.id));
  const previousLockByKey = new Map<string, HostLockfile['artifacts'][number]>();
  for (const item of lockfile?.artifacts ?? []) {
    previousLockByKey.set(`${item.path}::${item.marker_id ?? ''}`, item);
  }

  const operations: PlannedFileOp[] = [];
  const nextArtifacts: HostLockfile['artifacts'] = [];
  const packagesSynced: Record<string, string> = {};
  const workingFileContents = new Map<string, string>();

  const getWorking = (relPath: string): string | undefined => {
    if (workingFileContents.has(relPath)) return workingFileContents.get(relPath);
    const disk = readExisting(repoRoot, relPath);
    if (disk !== undefined) workingFileContents.set(relPath, disk);
    return disk;
  };

  for (const pkg of activePackages) {
    packagesSynced[pkg.id] = pkg.upstreamSyncedSha;
    const artifacts = pkg.render({ repoRoot, profile, enabledPackages: enabledSet });

    for (const artifact of artifacts) {
      if (artifact.zone === 'managed') {
        const renderedHash = sha256(artifact.content);
        const current = getWorking(artifact.path);
        const prev = previousLockByKey.get(`${artifact.path}::`);

        if (current === undefined) {
          operations.push({
            action: 'create',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            content: artifact.content,
            baseSha256: renderedHash,
          });
          workingFileContents.set(artifact.path, artifact.content);
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'managed',
            base_sha256: renderedHash,
          });
        } else if (current === artifact.content) {
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            reason: 'Already up to date',
            baseSha256: renderedHash,
          });
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'managed',
            base_sha256: renderedHash,
          });
        } else if (mode === 'upgrade' && prev && sha256(current) === prev.base_sha256) {
          operations.push({
            action: 'update',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            content: artifact.content,
            baseSha256: renderedHash,
          });
          workingFileContents.set(artifact.path, artifact.content);
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'managed',
            base_sha256: renderedHash,
          });
        } else if (mode === 'upgrade') {
          operations.push({
            action: 'conflict',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            reason: 'Managed file was edited locally; move host rules into .agents/local/ before upgrading',
            baseSha256: prev?.base_sha256 ?? sha256(current),
          });
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'managed',
            base_sha256: prev?.base_sha256 ?? sha256(current),
          });
        } else {
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            reason: 'Existing host file preserved during init',
            baseSha256: sha256(current),
          });
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'managed',
            base_sha256: sha256(current),
          });
        }
      } else if (artifact.zone === 'slotted') {
        const blockHash = sha256(artifact.content);
        const current = getWorking(artifact.path);
        const merged = upsertMarkedBlock(current, artifact.markerId, artifact.content, artifact.createHeader);

        if (current === undefined) {
          operations.push({
            action: 'create',
            path: artifact.path,
            zone: 'slotted',
            packageId: pkg.id,
            markerId: artifact.markerId,
            content: merged,
            baseSha256: blockHash,
          });
          workingFileContents.set(artifact.path, merged);
        } else if (merged === current) {
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'slotted',
            packageId: pkg.id,
            markerId: artifact.markerId,
            reason: 'Slot already up to date',
            baseSha256: blockHash,
          });
        } else {
          operations.push({
            action: 'update-slot',
            path: artifact.path,
            zone: 'slotted',
            packageId: pkg.id,
            markerId: artifact.markerId,
            content: merged,
            baseSha256: blockHash,
          });
          workingFileContents.set(artifact.path, merged);
        }

        nextArtifacts.push({
          path: artifact.path,
          package_id: pkg.id,
          zone: 'slotted',
          marker_id: artifact.markerId,
          base_sha256: blockHash,
        });
      } else {
        // host-owned: create starter only if absent and no existing host home supersedes it; never overwrite
        const existingHome = artifact.skipIfExistsHome
          ? profile.host.existing_homes[artifact.skipIfExistsHome]
          : undefined;
        const current = getWorking(artifact.path);
        const starterHash = sha256(artifact.content);
        const prev = previousLockByKey.get(`${artifact.path}::`);

        if (existingHome && current === undefined) {
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'host-owned',
            packageId: pkg.id,
            reason: `Reusing existing host home at ${existingHome}`,
            baseSha256: starterHash,
          });
        } else if (current === undefined) {
          operations.push({
            action: 'create',
            path: artifact.path,
            zone: 'host-owned',
            packageId: pkg.id,
            content: artifact.content,
            baseSha256: starterHash,
          });
          workingFileContents.set(artifact.path, artifact.content);
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'host-owned',
            base_sha256: starterHash,
          });
        } else {
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'host-owned',
            packageId: pkg.id,
            reason: 'Host-owned file is never overwritten',
            baseSha256: prev?.base_sha256 ?? starterHash,
          });
          if (advise && prev && prev.base_sha256 !== starterHash) {
            operations.push({
              action: 'advisory',
              path: artifact.path,
              packageId: pkg.id,
              message: `Starter template for ${artifact.path} changed upstream; review new patterns manually`,
            });
          }
          nextArtifacts.push({
            path: artifact.path,
            package_id: pkg.id,
            zone: 'host-owned',
            base_sha256: prev?.base_sha256 ?? starterHash,
          });
        }
      }
    }
  }

  // Client compatibility symlinks for Claude Code when instructions/root is enabled
  if (enabledSet.has('instructions/root') && profile.host.clients.includes('claude-code')) {
    const symlinks: ReadonlyArray<{ path: string; target: string }> = [
      { path: 'CLAUDE.md', target: 'AGENTS.md' },
      { path: '.claude/skills', target: '../.agents/skills' },
    ];
    for (const link of symlinks) {
      const full = resolve(repoRoot, link.path);
      if (!lstatSync(full, { throwIfNoEntry: false })) {
        operations.push({
          action: 'symlink',
          path: link.path,
          target: link.target,
          packageId: 'instructions/root',
        });
      }
    }
  }

  const nextLockfile: HostLockfile = {
    lock_version: 2,
    seed_version: seedVersion,
    packages_synced: packagesSynced,
    artifacts: nextArtifacts,
  };

  return {
    mode,
    profile,
    operations,
    nextLockfile,
    hasConflicts: operations.some((op) => op.action === 'conflict'),
  };
}

export function applyAdoptionPlan(repoRoot: string, plan: AdoptionPlan, dryRun = false): void {
  if (dryRun) return;

  for (const op of plan.operations) {
    if (op.action === 'create' || op.action === 'update' || op.action === 'update-slot') {
      const full = resolve(repoRoot, op.path);
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, op.content, 'utf8');
    } else if (op.action === 'symlink') {
      const full = resolve(repoRoot, op.path);
      mkdirSync(dirname(full), { recursive: true });
      symlinkSync(op.target, full);
    }
  }

  const configFull = resolve(repoRoot, CONFIG_PATH);
  mkdirSync(dirname(configFull), { recursive: true });
  writeFileSync(configFull, serializeHostProfile(plan.profile), 'utf8');

  const lockFull = resolve(repoRoot, LOCKFILE_PATH);
  mkdirSync(dirname(lockFull), { recursive: true });
  writeFileSync(lockFull, `${JSON.stringify(plan.nextLockfile, null, 2)}\n`, 'utf8');
}

export function runDoctor(
  repoRoot: string,
  profile: HostProfile,
  lockfile: HostLockfile | undefined,
): DoctorReport {
  const issues: DoctorIssue[] = [];

  for (const [name, binding] of Object.entries(profile.host.commands)) {
    if (binding.status === 'unconfigured') {
      issues.push({
        severity: 'warning',
        code: 'UNCONFIGURED_COMMAND',
        path: CONFIG_PATH,
        message: `host.commands.${name} is unconfigured (${binding.reason})`,
      });
    }
  }

  if (!lockfile) {
    issues.push({
      severity: 'error',
      code: 'MISSING_LOCKFILE',
      path: LOCKFILE_PATH,
      message: `Missing ${LOCKFILE_PATH}; run repo-seed init to record baseline hashes`,
    });
  } else {
    for (const item of lockfile.artifacts) {
      const full = resolve(repoRoot, item.path);
      if (!existsSync(full)) {
        issues.push({
          severity: 'error',
          code: 'MISSING_ARTIFACT',
          path: item.path,
          message: `Tracked ${item.zone} file is missing on disk (${item.package_id})`,
        });
        continue;
      }
      if (item.zone === 'managed') {
        const currentHash = sha256(readFileSync(full, 'utf8'));
        if (currentHash !== item.base_sha256) {
          issues.push({
            severity: 'warning',
            code: 'MANAGED_FILE_MODIFIED',
            path: item.path,
            message: 'Managed file differs from lockfile baseline; move host overrides into .agents/local/',
          });
        }
      }
    }
  }

  if (profile.host.clients.includes('claude-code')) {
    for (const linkPath of ['CLAUDE.md', '.claude/skills']) {
      const full = resolve(repoRoot, linkPath);
      const stat = lstatSync(full, { throwIfNoEntry: false });
      if (!stat) {
        issues.push({
          severity: 'warning',
          code: 'MISSING_CLIENT_LINK',
          path: linkPath,
          message: `Expected Claude Code link ${linkPath} is missing`,
        });
      } else if (stat.isSymbolicLink()) {
        const target = readlinkSync(full);
        const resolvedTarget = resolve(dirname(full), target);
        if (!existsSync(resolvedTarget)) {
          issues.push({
            severity: 'error',
            code: 'BROKEN_SYMLINK',
            path: linkPath,
            message: `Symlink ${linkPath} -> ${target} points to a missing target`,
          });
        }
      }
    }
  }

  return {
    ok: issues.every((issue) => issue.severity !== 'error'),
    issues,
  };
}
