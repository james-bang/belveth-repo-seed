import { pairAnchorOfArgument, type TranslationPairingRequest } from '../foundation/src/i18n/translation-pairing.ts';

export interface PairingOptions { list?: boolean; all?: boolean; cached?: boolean }

/**
 * Select a pairing operation from parsed CLI options. Confirmation requires
 * named pairs or explicit all; listing is corpus-only and cached checks name paths.
 * @throws Error for incompatible options or an implicit bulk confirmation.
 */
export function pairingRequest(mode: 'check' | 'confirm', pairs: readonly string[], options: PairingOptions = {}): TranslationPairingRequest {
  const anchors = [...new Set(pairs.map(pairAnchorOfArgument))].sort();
  const listMode = options.list === true;
  const writeMode = mode === 'confirm';
  const allMode = options.all === true;
  const cachedMode = options.cached === true;
  if (listMode && (writeMode || allMode || cachedMode || anchors.length > 0)) {
    throw new Error('--list reports the whole corpus and takes no other flags or paths');
  }
  if (allMode && !writeMode) throw new Error('--all is only available with repo-seed i18n confirm');
  if (cachedMode && writeMode) throw new Error('--cached is a read-only option for repo-seed i18n check');
  if (cachedMode && anchors.length === 0) throw new Error('--cached requires the staged pair paths to check');
  if (writeMode) {
    if (anchors.length > 0 && allMode) throw new Error('repo-seed i18n confirm accepts either pair paths or --all, not both');
    if (anchors.length === 0 && !allMode) {
      throw new Error('repo-seed i18n confirm requires one or more reviewed pair paths or --all to confirm every complete pair');
    }
    return { input: 'worktree', mode: 'confirm', scope: allMode ? 'corpus' : 'pairs', anchors };
  }
  if (listMode) return { input: 'worktree', mode: 'list', scope: 'corpus', anchors: [] };
  return { input: cachedMode ? 'index' : 'worktree', mode: 'check', scope: anchors.length > 0 ? 'pairs' : 'corpus', anchors };
}
