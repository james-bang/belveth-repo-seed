import { describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  applyAdoptionPlan,
  planAdoption,
  probeHost,
  readHostLockfile,
  readHostProfile,
  runDoctor,
  type SeedPackage,
} from '../src/index.ts';

function makeFixturePackage(managedBody: string, slotBody: string, starterBody: string): SeedPackage {
  return {
    id: 'instructions/root',
    title: 'Root instructions',
    summary: 'Test package',
    default: true,
    upstreamSyncedSha: 'a27af8b2726eccfcbdbffc1c79b5100248bb81bc',
    render: () => [
      { zone: 'managed', path: '.agents/skills/seed-demo/SKILL.md', content: managedBody },
      { zone: 'slotted', path: 'AGENTS.md', markerId: 'entry', content: slotBody },
      { zone: 'host-owned', path: '.agents/local/rules.md', content: starterBody },
    ],
  };
}

describe('@belveth/seed-core-adoption', () => {
  it('probes a Python CLI repo with existing docs/adr without inventing node commands', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-probe-py-'));
    try {
      mkdirSync(join(dir, 'docs/adr'), { recursive: true });
      mkdirSync(join(dir, 'tests'), { recursive: true });
      writeFileSync(
        join(dir, 'pyproject.toml'),
        '[project]\nname = "demo"\n[project.scripts]\ndemo = "demo:main"\n[tool.ruff]\n[tool.pytest.ini_options]\n',
      );

      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      expect(profile.host.stack).toEqual(['python']);
      expect(profile.host.topology).toBe('single-package');
      expect(profile.host.app_kind).toEqual(['cli']);
      expect(profile.host.commands.lint).toEqual({ status: 'configured', cmd: 'ruff check .' });
      expect(profile.host.commands.test_unit).toEqual({ status: 'configured', cmd: 'pytest' });
      expect(profile.host.commands.verify_entry.status).toBe('unconfigured');
      expect(profile.host.existing_homes.decisions).toBe('docs/adr');
      expect(profile.options.notes_mode).toBe('existing-adr');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('fast-forwards managed skills and updates slots on upgrade while preserving host prose and host-owned rules', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-upgrade-'));
    try {
      writeFileSync(join(dir, 'AGENTS.md'), '# Host Rules\n\nNever drop production tables.\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });

      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');
      const initPlan = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.0',
        profile,
        packages: [v1],
        mode: 'init',
      });
      applyAdoptionPlan(dir, initPlan);

      // Host customizes its host-owned local rules
      writeFileSync(join(dir, '.agents/local/rules.md'), '# Host Custom Rules\n- Always verify exit code.\n');

      // Upstream updates managed skill, slot block, and starter template
      const v2 = makeFixturePackage('# Skill v2\n', 'Slot v2', '# Starter v2\n');
      const loadedProfile = readHostProfile(dir)!;
      const loadedLock = readHostLockfile(dir)!;

      const upgradePlan = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: loadedProfile,
        lockfile: loadedLock,
        packages: [v2],
        mode: 'upgrade',
        advise: true,
      });

      expect(upgradePlan.hasConflicts).toBe(false);
      expect(upgradePlan.operations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ action: 'update', path: '.agents/skills/seed-demo/SKILL.md' }),
          expect.objectContaining({ action: 'update-slot', path: 'AGENTS.md' }),
          expect.objectContaining({ action: 'preserve', path: '.agents/local/rules.md' }),
          expect.objectContaining({ action: 'advisory', path: '.agents/local/rules.md' }),
        ]),
      );

      applyAdoptionPlan(dir, upgradePlan);
      expect(readFileSync(join(dir, '.agents/skills/seed-demo/SKILL.md'), 'utf8')).toBe('# Skill v2\n');
      expect(readFileSync(join(dir, '.agents/local/rules.md'), 'utf8')).toContain('Always verify exit code.');
      const agentsMd = readFileSync(join(dir, 'AGENTS.md'), 'utf8');
      expect(agentsMd).toContain('Never drop production tables.');
      expect(agentsMd).toContain('Slot v2');
      expect(agentsMd).not.toContain('Slot v1');

      // Doctor passes with only unconfigured command warnings (no errors)
      const doctor = runDoctor(dir, loadedProfile, readHostLockfile(dir));
      expect(doctor.ok).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('flags a conflict instead of clobbering when a host edits a managed skill directly', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-conflict-'));
    try {
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');
      applyAdoptionPlan(
        dir,
        planAdoption({ repoRoot: dir, seedVersion: '2.0.0-alpha.0', profile, packages: [v1], mode: 'init' }),
      );

      // Host directly edits managed skill
      writeFileSync(join(dir, '.agents/skills/seed-demo/SKILL.md'), '# Host hacked skill\n');

      const v2 = makeFixturePackage('# Skill v2\n', 'Slot v1', '# Starter v1\n');
      const upgradePlan = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir)!,
        packages: [v2],
        mode: 'upgrade',
      });

      expect(upgradePlan.hasConflicts).toBe(true);
      expect(upgradePlan.operations).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ action: 'conflict', path: '.agents/skills/seed-demo/SKILL.md' }),
        ]),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('never promotes host-owned pre-existing files or edited skills into lockfile baselines on init/add', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-no-promote-'));
    try {
      mkdirSync(join(dir, '.agents/skills/seed-demo'), { recursive: true });
      writeFileSync(join(dir, '.agents/skills/seed-demo/SKILL.md'), '# Host pre-existing skill\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');

      applyAdoptionPlan(
        dir,
        planAdoption({ repoRoot: dir, seedVersion: '2.0.0-alpha.0', profile, packages: [v1], mode: 'init' }),
      );

      // Immediate upgrade must report conflict and refuse to clobber host's pre-existing file
      const upg = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.0',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir),
        packages: [v1],
        mode: 'upgrade',
      });
      expect(upg.hasConflicts).toBe(true);
      expect(readFileSync(join(dir, '.agents/skills/seed-demo/SKILL.md'), 'utf8')).toBe('# Host pre-existing skill\n');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('detects corrupted slot markers and local edits inside slots without deleting host rules', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-slot-corrupt-'));
    try {
      writeFileSync(join(dir, 'AGENTS.md'), '# Host Intro\n\nKeep this rule.\n');
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');
      applyAdoptionPlan(
        dir,
        planAdoption({ repoRoot: dir, seedVersion: '2.0.0-alpha.0', profile, packages: [v1], mode: 'init' }),
      );

      // Remove closing marker while keeping handwritten rules after start marker
      const broken = readFileSync(join(dir, 'AGENTS.md'), 'utf8').replace('<!-- repo-seed:entry:end -->', '\nHandwritten rule below.\n');
      writeFileSync(join(dir, 'AGENTS.md'), broken);

      const doctor = runDoctor(dir, readHostProfile(dir)!, readHostLockfile(dir));
      expect(doctor.ok).toBe(false);
      expect(doctor.issues.some((i) => i.code === 'MALFORMED_SLOT_MARKERS')).toBe(true);

      const v2 = makeFixturePackage('# Skill v1\n', 'Slot v2', '# Starter v1\n');
      const upg = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir),
        packages: [v2],
        mode: 'upgrade',
      });
      expect(upg.hasConflicts).toBe(true);
      expect(upg.operations.some((op) => op.action === 'conflict' && op.path === 'AGENTS.md')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refuses to overwrite local edits inside a slot on init/add or when lockfile is missing, and blocks removing both markers', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-slot-guard-'));
    try {
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');
      applyAdoptionPlan(
        dir,
        planAdoption({ repoRoot: dir, seedVersion: '2.0.0-alpha.0', profile, packages: [v1], mode: 'init' }),
      );

      // Bare lost lockfile (even when slot content is unchanged) must conflict on upgrade instead of silently rebuilding lockfile
      const bareLostLock = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.0',
        profile: readHostProfile(dir)!,
        lockfile: undefined,
        packages: [v1],
        mode: 'upgrade',
      });
      expect(bareLostLock.hasConflicts).toBe(true);

      // Edit inside slot before end marker
      const edited = readFileSync(join(dir, 'AGENTS.md'), 'utf8').replace(
        '<!-- repo-seed:entry:end -->',
        'HOST local rule\n<!-- repo-seed:entry:end -->',
      );
      writeFileSync(join(dir, 'AGENTS.md'), edited);

      // Re-running init/add with updated slot content must conflict rather than deleting HOST local rule
      const v2 = makeFixturePackage('# Skill v1\n', 'Slot v2', '# Starter v1\n');
      const addPlan = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.0',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir),
        packages: [v2],
        mode: 'init',
      });
      expect(addPlan.hasConflicts).toBe(true);

      // Missing lockfile must also conflict on upgrade instead of clobbering
      const lostLockPlan = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: readHostProfile(dir)!,
        lockfile: undefined,
        packages: [v2],
        mode: 'upgrade',
      });
      expect(lostLockPlan.hasConflicts).toBe(true);

      // Removing BOTH markers then upgrading must conflict instead of appending a second block
      writeFileSync(join(dir, 'AGENTS.md'), '# AGENTS.md\n\nCustom rules only.\n');
      const removedBoth = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir),
        packages: [v2],
        mode: 'upgrade',
      });
      expect(removedBoth.hasConflicts).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('rejects unknown package IDs before modifying lockfile and keeps host YAML comments during upgrade', () => {
    const dir = mkdtempSync(join(tmpdir(), 'seed-unknown-pkg-'));
    try {
      const profile = probeHost(dir, { bundles: ['default'], packages: ['instructions/root'] });
      const v1 = makeFixturePackage('# Skill v1\n', 'Slot v1', '# Starter v1\n');
      applyAdoptionPlan(
        dir,
        planAdoption({ repoRoot: dir, seedVersion: '2.0.0-alpha.0', profile, packages: [v1], mode: 'init' }),
      );

      // Add a comment to .agents/repo-seed.yml
      const cfgPath = join(dir, '.agents/repo-seed.yml');
      writeFileSync(cfgPath, `# Host comment\n${readFileSync(cfgPath, 'utf8')}`);

      const v2 = makeFixturePackage('# Skill v2\n', 'Slot v1', '# Starter v1\n');
      const upg = planAdoption({
        repoRoot: dir,
        seedVersion: '2.0.0-alpha.1',
        profile: readHostProfile(dir)!,
        lockfile: readHostLockfile(dir),
        packages: [v2],
        mode: 'upgrade',
      });
      applyAdoptionPlan(dir, upg, { dryRun: false, writeConfig: false });
      expect(readFileSync(cfgPath, 'utf8')).toContain('# Host comment');

      // Unknown package ID must throw instead of silently dropping lock entries
      expect(() =>
        planAdoption({
          repoRoot: dir,
          seedVersion: '2.0.0-alpha.1',
          profile: { ...readHostProfile(dir)!, packages: ['docs/typo'] },
          lockfile: readHostLockfile(dir),
          packages: [v2],
          mode: 'upgrade',
        }),
      ).toThrow(/Unknown package ID/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
