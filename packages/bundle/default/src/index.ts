import type { SeedBundle, SeedPackage } from '../../../core/adoption/src/index.ts';
import { docsConventionsPackage } from '../../../docs/conventions/src/index.ts';
import { engineeringGuidelinesPackage } from '../../../engineering/guidelines/src/index.ts';
import { engineeringReviewPackage } from '../../../engineering/review/src/index.ts';
import { instructionsRootPackage } from '../../../instructions/root/src/index.ts';
import { memoryNotesPackage } from '../../../memory/notes/src/index.ts';
import { verificationGatesPackage } from '../../../verification/gates/src/index.ts';

export const DEFAULT_PACKAGE_IDS = [
  'instructions/root',
  'docs/conventions',
  'memory/notes',
  'engineering/guidelines',
  'engineering/review',
  'verification/gates',
] as const;

export const defaultBundle: SeedBundle = {
  id: 'default',
  title: 'Default repository harness',
  summary: 'Minimal cross-stack harness: root AGENTS.md + budgets, docs conventions + link checks, notes/ADR interop, guidelines, review, and change-scope/pre-push gates.',
  packages: DEFAULT_PACKAGE_IDS,
};

export const ALL_PACKAGES: readonly SeedPackage[] = [
  instructionsRootPackage,
  docsConventionsPackage,
  memoryNotesPackage,
  engineeringGuidelinesPackage,
  engineeringReviewPackage,
  verificationGatesPackage,
];

export const ALL_BUNDLES: readonly SeedBundle[] = [defaultBundle];

export function resolvePackageSelection(input: {
  readonly bundles?: readonly string[];
  readonly packages?: readonly string[];
}): { readonly bundles: string[]; readonly packages: string[] } {
  const pkgMap = new Map(ALL_PACKAGES.map((pkg) => [pkg.id, pkg]));
  const bundleMap = new Map(ALL_BUNDLES.map((bundle) => [bundle.id, bundle]));

  const selectedBundles: string[] = [];
  const selectedPackages = new Set<string>();

  const bundleIds = input.bundles && input.bundles.length > 0
    ? input.bundles
    : input.packages && input.packages.length > 0
      ? []
      : ['default'];

  for (const bundleId of bundleIds) {
    const normalized = bundleId.replace(/^bundle\//, '');
    const bundle = bundleMap.get(normalized);
    if (!bundle) {
      throw new Error(`Unknown bundle: ${bundleId}. Available bundles: ${ALL_BUNDLES.map((b) => b.id).join(', ')}`);
    }
    selectedBundles.push(bundle.id);
    for (const pkgId of bundle.packages) selectedPackages.add(pkgId);
  }

  for (const pkgId of input.packages ?? []) {
    if (!pkgMap.has(pkgId)) {
      throw new Error(`Unknown package: ${pkgId}. Available packages: ${ALL_PACKAGES.map((p) => p.id).join(', ')}`);
    }
    selectedPackages.add(pkgId);
  }

  return {
    bundles: [...new Set(selectedBundles)],
    packages: [...selectedPackages],
  };
}
