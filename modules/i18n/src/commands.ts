import type { Command } from 'commander';
import { translationBrief } from './gen-translation-brief.ts';
import { mergePairing, type PairingMergeRequest } from './merge-translation-pairing.ts';
import { pairAnchorOfArgument, type TranslationPairingRequest } from './translation-pairing.ts';
import { checkPairing } from './verify-translation-pairing.ts';
import { checkTranslationPrompt } from './verify-translation-prompt.ts';
import type { CommandContext } from '../../module.ts';
import { checkResult, message, type Result } from '../../result.ts';

interface PairingOptions { list?: boolean; all?: boolean; cached?: boolean }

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

function pairing(root: string, mode: 'check' | 'confirm', pairs: string[], options: PairingOptions): Result {
  let request: ReturnType<typeof pairingRequest>;
  try { request = pairingRequest(mode, pairs, options); }
  catch (error) { return checkResult('translation-pairing', [], [`verify-translation-pairing: ${message(error)}`], [], 2); }
  return checkPairing(root, request);
}

export function registerI18nCommands(program: Command, { rootOf, packageRoot, output }: CommandContext): void {
  const i18n = program.command('i18n').description('Maintain reviewed bilingual pairs');
  i18n.command('check').argument('[pairs...]', 'Pair files').option('--cached', 'Check exact staged bytes').option('--list', 'List corpus state without failing for drift')
    .action((pairs, options, command) => output(pairing(rootOf(command, options.cached), 'check', pairs, options), true));
  i18n.command('confirm').argument('[pairs...]', 'Reviewed pair files').option('--all', 'Confirm all complete pairs')
    .action((pairs, options, command) => output(pairing(rootOf(command, true), 'confirm', pairs, options), true));
  i18n.command('brief').argument('[pairs...]', 'Pair files').option('--apply', 'Apply eligible shared code-fence changes')
    .action((pairs, options, command) => output(translationBrief(rootOf(command, true), { pairs, apply: options.apply }), true));
  i18n.command('check-prompt').option('--snapshot', 'Print the rendered request and recorded response')
    .action((options, command) => {
      const result = checkTranslationPrompt(rootOf(command), packageRoot, options.snapshot);
      if (options.snapshot && !command.optsWithGlobals().json && result.status === 'passed') process.stdout.write(result.output!.join(''));
      else output(result);
    });
  i18n.command('merge').argument('[files...]', 'Git driver: ancestor current other repository-path').option('--resolve', 'Resolve safe pairing records in the index').option('--probe', 'Check driver runtime availability')
    .action((files: string[], options, command) => {
      try {
        if (command.optsWithGlobals().json) throw new Error('Git merge protocol does not accept --json');
        if ((options.resolve || options.probe) && files.length || options.resolve && options.probe) throw new Error('Use one merge mode');
        const root = rootOf(command, !options.probe, 'inherit');
        let request: PairingMergeRequest;
        if (options.probe) request = { mode: 'probe' };
        else if (options.resolve) request = { mode: 'resolve' };
        else {
          if (files.length !== 4) throw new Error('merge-driver mode requires <ancestor> <current> <other> <repository-path>');
          const [ancestor, current, other, path] = files;
          request = { mode: 'driver', ancestor, current, other, path };
        }
        const paths = mergePairing(root, request);
        if (options.resolve) for (const path of paths) console.log(`merge-translation-pairing: resolved ${path}`);
      } catch (error) {
        console.error(`merge-translation-pairing: ${message(error)}`);
        console.error('Resolve owner conflicts, then run `repo-seed i18n confirm <pair>`; use `repo-seed i18n merge --resolve` for other safe records.');
        process.exitCode = 1;
      }
    });
}
