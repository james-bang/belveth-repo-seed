import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mergeTranslationPairingRecords, repositoryTranslationPairSource, resolveTranslationPairingConflicts } from './translation-pairing-merge.ts';

export type PairingMergeRequest =
  | { mode: 'probe' }
  | { mode: 'resolve' }
  | { mode: 'driver'; ancestor: string; current: string; other: string; path: string };

/** Driver writes its current file; resolve writes and stages verified sidecars; probe reads no Git state. */
export function mergePairing(root: string, request: PairingMergeRequest): string[] {
  if (request.mode === 'probe') return [];
  if (request.mode === 'resolve') return resolveTranslationPairingConflicts(root, repositoryTranslationPairSource(root));
  const { ancestor, current, other, path } = request;
  const merged = mergeTranslationPairingRecords(root, path, readFileSync(resolve(root, ancestor), 'utf8'), readFileSync(resolve(root, current), 'utf8'), readFileSync(resolve(root, other), 'utf8'), repositoryTranslationPairSource(root));
  writeFileSync(resolve(root, current), merged.record);
  return [path];
}
