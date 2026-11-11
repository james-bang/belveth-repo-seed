import { pairAnchorOfArgument, type TranslationPairingRequest } from './foundation/i18n/translation-pairing.ts';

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
  if (allMode && !writeMode) throw new Error('--all only applies to --write');
  if (cachedMode && writeMode) throw new Error('--cached is a read-only index check and cannot be combined with --write');
  if (cachedMode && anchors.length === 0) throw new Error('--cached requires the staged pair paths to check');
  if (writeMode) {
    if (anchors.length > 0 && allMode) throw new Error('--write takes either pair paths or --all, not both');
    if (anchors.length === 0 && !allMode) {
      throw new Error('--write requires the pair(s) you confirmed (any file of a pair), or --all to re-record every complete pair; recording pairs you did not review blesses unconfirmed content');
    }
    return { input: 'worktree', mode: 'confirm', scope: allMode ? 'corpus' : 'pairs', anchors };
  }
  if (listMode) return { input: 'worktree', mode: 'list', scope: 'corpus', anchors: [] };
  return { input: cachedMode ? 'index' : 'worktree', mode: 'check', scope: anchors.length > 0 ? 'pairs' : 'corpus', anchors };
}
