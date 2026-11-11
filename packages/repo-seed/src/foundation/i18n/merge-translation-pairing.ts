import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mergeTranslationPairingRecords, repositoryTranslationPairSource, resolveTranslationPairingConflicts } from './translation-pairing-merge.ts';

/** Git owns driver exit semantics; only its current-file argument is overwritten. */
export function mergePairing(root: string, args: string[]): string[] {
  if (args[0] === '--probe' && args.length === 1) return [];
  if (args[0] === '--resolve' && args.length === 1) return resolveTranslationPairingConflicts(root, repositoryTranslationPairSource(root));
  if (args.length !== 4) throw new Error('merge-driver mode requires <ancestor> <current> <other> <repository-path>');
  const [ancestor, current, other, path] = args as [string, string, string, string];
  const merged = mergeTranslationPairingRecords(root, path, readFileSync(resolve(root, ancestor), 'utf8'), readFileSync(resolve(root, current), 'utf8'), readFileSync(resolve(root, other), 'utf8'), repositoryTranslationPairSource(root));
  writeFileSync(resolve(root, current), merged.record);
  return [path];
}
