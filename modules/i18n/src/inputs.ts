import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { inside } from '../../workspace/src/paths.ts';
import type { TranslationPairingManifest } from './translation-pairing.ts';

export const translationInputDefaults = {
  terminology: '.agents/references/i18n/terminology.md',
  prompt: '.agents/references/i18n/translation-prompt.md',
};

/** Read one selected host input; omitted fields select defaults, inaccessible files fail. Confined aliases are read-only. */
export function readTranslationInput(root: string, inputs: Pick<TranslationPairingManifest, 'terminology' | 'prompt'>, kind: keyof typeof translationInputDefaults): { path: string; text: string } {
  const path = inputs[kind] ?? translationInputDefaults[kind];
  const selected = resolve(root, path);
  if (!inside(root, selected)) throw new Error(`Path outside project: ${path}`);
  const file = realpathSync.native(selected);
  if (!inside(root, file)) throw new Error(`Path outside project: ${path}`);
  return { path, text: readFileSync(file, 'utf8') };
}
