import { readFileSync } from 'node:fs';
import { projectPath } from '../workspace/paths.ts';
import type { TranslationPairingManifest } from './translation-pairing.ts';

const defaults = {
  terminology: '.agents/references/i18n/terminology.md',
  prompt: '.agents/references/i18n/translation-prompt.md',
};

/** Read one selected host input; omitted fields select defaults, inaccessible files fail. */
export function readTranslationInput(root: string, inputs: Pick<TranslationPairingManifest, 'terminology' | 'prompt'>, kind: keyof typeof defaults): { path: string; text: string } {
  const path = inputs[kind] ?? defaults[kind];
  return { path, text: readFileSync(projectPath(root, path), 'utf8') };
}
