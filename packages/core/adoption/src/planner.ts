import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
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

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = haystack.indexOf(needle, pos);
    if (idx === -1) return count;
    count += 1;
    pos = idx + needle.length;
  }
}

export type SlotInspectResult =
  | { readonly kind: 'absent' }
  | { readonly kind: 'valid'; readonly innerContent: string; readonly startIdx: number; readonly endIdx: number }
  | { readonly kind: 'malformed'; readonly reason: string };

export function inspectMarkedBlock(content: string, markerId: string): SlotInspectResult {
  const start = markerStart(markerId);
  const end = markerEnd(markerId);
  const startCount = countOccurrences(content, start);
  const endCount = countOccurrences(content, end);

  if (startCount === 0 && endCount === 0) {
    return { kind: 'absent' };
  }
  if (startCount !== 1 || endCount !== 1) {
    return {
      kind: 'malformed',
      reason: `Expected exactly one ${start} and one ${end} marker (found start=${String(startCount)}, end=${String(endCount)})`,
    };
  }

  const startIdx = content.indexOf(start);
  const endIdx = content.indexOf(end);
  if (endIdx < startIdx) {
    return {
      kind: 'malformed',
      reason: `Slot end marker appears before start marker for ${markerId}`,
    };
  }

  const afterStart = startIdx + start.length;
  const rawInner = content.slice(afterStart, endIdx);
  const trimmedInner = rawInner.replace(/^\r?\n/, '').replace(/\r?\n$/, '');
  return { kind: 'valid', innerContent: trimmedInner, startIdx, endIdx };
}

export function upsertMarkedBlock(
  existingContent: string | undefined,
  markerId: string,
  innerBlock: string,
  createHeader = '# AGENTS.md\n\n',
): { readonly ok: true; readonly content: string } | { readonly ok: false; readonly reason: string } {
  const start = markerStart(markerId);
  const end = markerEnd(markerId);
  const normalizedInner = innerBlock.trimEnd();
  const block = `${start}\n${normalizedInner}\n${end}`;

  if (existingContent === undefined) {
    return { ok: true, content: `${createHeader}${block}\n` };
  }

  const inspected = inspectMarkedBlock(existingContent, markerId);
  if (inspected.kind === 'malformed') {
    return { ok: false, reason: inspected.reason };
  }
  if (inspected.kind === 'valid') {
    const before = existingContent.slice(0, inspected.startIdx);
    const after = existingContent.slice(inspected.endIdx + end.length);
    return { ok: true, content: `${before}${block}${after}` };
  }

  const separator = existingContent.endsWith('\n\n')
    ? ''
    : existingContent.endsWith('\n')
      ? '\n'
      : '\n\n';
  return { ok: true, content: `${existingContent}${separator}${block}\n` };
}

export function assertInsideRepo(repoRoot: string, relPath: string): string {
  const full = resolve(repoRoot, relPath);
  const rel = relative(repoRoot, full);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new Error(`Path escapes repository root: ${relPath}`);
  }
  return full;
}

function readExisting(repoRoot: string, relPath: string): string | undefined {
  const full = assertInsideRepo(repoRoot, relPath);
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
  const packageMap = new Map(packages.map((pkg) => [pkg.id, pkg]));

  // Validate every declared package ID strictly so typos never wipe the lockfile.
  const unknownPackages = profile.packages.filter((id) => !packageMap.has(id));
  if (unknownPackages.length > 0) {
    throw new Error(
      `Unknown package ID(s) in ${CONFIG_PATH}: ${unknownPackages.join(', ')}. Available: ${packages.map((p) => p.id).join(', ')}`,
    );
  }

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
  let hasAnySkill = false;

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
      if (artifact.path.startsWith('.agents/skills/')) hasAnySkill = true;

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
            reason: prev
              ? 'Managed file was edited locally; move host rules into root AGENTS.md (outside the slot) or docs/ before upgrading'
              : 'File predates Repo Seed adoption and is not tracked in lockfile; refusing to overwrite',
            baseSha256: prev?.base_sha256 ?? renderedHash,
          });
          if (prev) {
            nextArtifacts.push(prev);
          }
        } else {
          // mode === 'init' (or 'add'): preserve host content and NEVER promote unknown/edited host bytes
          // as a trusted Repo Seed baseline in the lockfile.
          operations.push({
            action: 'preserve',
            path: artifact.path,
            zone: 'managed',
            packageId: pkg.id,
            reason: 'Existing host file preserved without overwriting baseline',
            baseSha256: prev?.base_sha256 ?? renderedHash,
          });
          if (prev) {
            nextArtifacts.push(prev);
          }
        }
      } else if (artifact.zone === 'slotted') {
        const normalizedInner = artifact.content.trimEnd();
        const blockHash = sha256(normalizedInner);
        const current = getWorking(artifact.path);
        const prev = previousLockByKey.get(`${artifact.path}::${artifact.markerId}`);

        if (current !== undefined) {
          const inspected = inspectMarkedBlock(current, artifact.markerId);
          if (inspected.kind === 'malformed') {
            operations.push({
              action: 'conflict',
              path: artifact.path,
              zone: 'slotted',
              packageId: pkg.id,
              markerId: artifact.markerId,
              reason: `Malformed slot markers: ${inspected.reason}`,
              baseSha256: prev?.base_sha256 ?? blockHash,
            });
            if (prev) nextArtifacts.push(prev);
            continue;
          }
          if (inspected.kind === 'absent' && prev) {
            operations.push({
              action: 'conflict',
              path: artifact.path,
              zone: 'slotted',
              packageId: pkg.id,
              markerId: artifact.markerId,
              reason: `Slot markers (${artifact.markerId}) were removed from ${artifact.path}; refusing to append duplicate block`,
              baseSha256: prev.base_sha256,
            });
            nextArtifacts.push(prev);
            continue;
          }
          if (inspected.kind === 'valid') {
            const matchesTrustedBaseline = prev !== undefined && sha256(inspected.innerContent) === prev.base_sha256;
            const missingLockOnUpgrade = mode === 'upgrade' && prev === undefined;
            if (missingLockOnUpgrade || (inspected.innerContent !== normalizedInner && !matchesTrustedBaseline)) {
              operations.push({
                action: 'conflict',
                path: artifact.path,
                zone: 'slotted',
                packageId: pkg.id,
                markerId: artifact.markerId,
                reason: prev
                  ? `Slotted section (${artifact.markerId}) was edited locally; move host rules outside the markers before updating`
                  : `Slotted section (${artifact.markerId}) has no lockfile baseline; refusing to overwrite or adopt without lockfile`,
                baseSha256: prev?.base_sha256 ?? blockHash,
              });
              if (prev) nextArtifacts.push(prev);
              continue;
            }
          }
        }

        const merged = upsertMarkedBlock(current, artifact.markerId, normalizedInner, artifact.createHeader);
        if (!merged.ok) {
          operations.push({
            action: 'conflict',
            path: artifact.path,
            zone: 'slotted',
            packageId: pkg.id,
            markerId: artifact.markerId,
            reason: merged.reason,
            baseSha256: prev?.base_sha256 ?? blockHash,
          });
          if (prev) nextArtifacts.push(prev);
          continue;
        }

        if (current === undefined) {
          operations.push({
            action: 'create',
            path: artifact.path,
            zone: 'slotted',
            packageId: pkg.id,
            markerId: artifact.markerId,
            content: merged.content,
            baseSha256: blockHash,
          });
          workingFileContents.set(artifact.path, merged.content);
        } else if (merged.content === current) {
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
            content: merged.content,
            baseSha256: blockHash,
          });
          workingFileContents.set(artifact.path, merged.content);
        }

        nextArtifacts.push({
          path: artifact.path,
          package_id: pkg.id,
          zone: 'slotted',
          marker_id: artifact.markerId,
          base_sha256: blockHash,
        });
      } else {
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

  // Client compatibility symlinks for Claude Code when instructions/root is enabled.
  // Only create .claude/skills when at least one skill exists or is planned so we never leave a dangling link.
  if (enabledSet.has('instructions/root') && profile.host.clients.includes('claude-code')) {
    const symlinks: Array<{ path: string; target: string }> = [{ path: 'CLAUDE.md', target: 'AGENTS.md' }];
    if (hasAnySkill || existsSync(resolve(repoRoot, '.agents/skills'))) {
      symlinks.push({ path: '.claude/skills', target: '../.agents/skills' });
    }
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

export function applyAdoptionPlan(
  repoRoot: string,
  plan: AdoptionPlan,
  options: { readonly dryRun?: boolean; readonly writeConfig?: boolean } | boolean = false,
): void {
  const dryRun = typeof options === 'boolean' ? options : Boolean(options.dryRun);
  const writeConfig = typeof options === 'boolean' ? plan.mode === 'init' : (options.writeConfig ?? plan.mode === 'init');
  if (dryRun) return;

  for (const op of plan.operations) {
    if (op.action === 'create' || op.action === 'update' || op.action === 'update-slot') {
      const full = assertInsideRepo(repoRoot, op.path);
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, op.content, 'utf8');
    } else if (op.action === 'symlink') {
      const full = assertInsideRepo(repoRoot, op.path);
      mkdirSync(dirname(full), { recursive: true });
      symlinkSync(op.target, full);
    }
  }

  if (writeConfig) {
    const configFull = resolve(repoRoot, CONFIG_PATH);
    mkdirSync(dirname(configFull), { recursive: true });
    writeFileSync(configFull, serializeHostProfile(plan.profile), 'utf8');
  }

  const lockFull = resolve(repoRoot, LOCKFILE_PATH);
  const nextLockText = `${JSON.stringify(plan.nextLockfile, null, 2)}\n`;
  const existingLockText = existsSync(lockFull) ? readFileSync(lockFull, 'utf8') : undefined;
  if (existingLockText !== nextLockText) {
    mkdirSync(dirname(lockFull), { recursive: true });
    writeFileSync(lockFull, nextLockText, 'utf8');
  }
}

export function runDoctor(
  repoRoot: string,
  profile: HostProfile,
  lockfile: HostLockfile | undefined,
  knownPackageIds?: ReadonlySet<string>,
): DoctorReport {
  const issues: DoctorIssue[] = [];

  if (knownPackageIds) {
    for (const pkgId of profile.packages) {
      if (!knownPackageIds.has(pkgId)) {
        issues.push({
          severity: 'error',
          code: 'UNKNOWN_PACKAGE',
          path: CONFIG_PATH,
          message: `Unknown package ID in ${CONFIG_PATH}: ${pkgId}`,
        });
      }
    }
  }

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
      const diskContent = readFileSync(full, 'utf8');
      if (item.zone === 'managed') {
        if (sha256(diskContent) !== item.base_sha256) {
          issues.push({
            severity: 'warning',
            code: 'MANAGED_FILE_MODIFIED',
            path: item.path,
            message: 'Managed file differs from lockfile baseline; move host overrides into root AGENTS.md (outside the slot) or docs/',
          });
        }
      } else if (item.zone === 'slotted' && item.marker_id) {
        const inspected = inspectMarkedBlock(diskContent, item.marker_id);
        if (inspected.kind === 'malformed') {
          issues.push({
            severity: 'error',
            code: 'MALFORMED_SLOT_MARKERS',
            path: item.path,
            message: `Corrupted slot markers (${item.marker_id}): ${inspected.reason}`,
          });
        } else if (inspected.kind === 'absent') {
          issues.push({
            severity: 'error',
            code: 'MISSING_SLOT_MARKERS',
            path: item.path,
            message: `Expected slot markers (${item.marker_id}) are missing from ${item.path}`,
          });
        } else if (sha256(inspected.innerContent) !== item.base_sha256) {
          issues.push({
            severity: 'warning',
            code: 'SLOTTED_BLOCK_MODIFIED',
            path: item.path,
            message: `Content inside managed slot (${item.marker_id}) was edited locally; move host rules outside the markers`,
          });
        }
      }
    }
  }

  if (profile.host.clients.includes('claude-code')) {
    const expectedLinks = ['CLAUDE.md'];
    if (existsSync(resolve(repoRoot, '.agents/skills'))) {
      expectedLinks.push('.claude/skills');
    }
    for (const linkPath of expectedLinks) {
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
