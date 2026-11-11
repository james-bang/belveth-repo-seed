import { packagePath } from './package-path.ts';
import { Command, CommanderError } from 'commander';
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { projectRoot } from './foundation/repository/paths.ts';
import { seed } from './seed.ts';
import { lint } from './lint.ts';
import { checkPairing } from './foundation/i18n/verify-translation-pairing.ts';
import { translationBrief } from './foundation/i18n/gen-translation-brief.ts';
import { mergePairing } from './foundation/i18n/merge-translation-pairing.ts';
import { checkTranslationPrompt } from './foundation/i18n/verify-translation-prompt.ts';
import { checkArchive } from './modules/notes/verify-archived-agent-notes.ts';
import { checkBudgets } from './foundation/checks/docs/verify-doc-budgets.ts';
import { message, type Result } from './foundation/diagnostics/result.ts';

let json = process.argv.includes('--json');
function output(result: Result, errorsToStderr = false) {
  if (json) console.log(JSON.stringify(result));
  else {
    for (const item of result.entries ?? []) console.log(`${item.action}\t${item.path}`);
    for (const line of result.output ?? []) console.log(line);
    const diagnosticOutput = errorsToStderr ? console.error : console.log;
    for (const diagnostic of result.diagnostics ?? []) diagnosticOutput(`${diagnostic.file}:${diagnostic.line}:${diagnostic.column} ${diagnostic.source}/${diagnostic.code}: ${diagnostic.message}`);
    for (const failure of result.failures) diagnosticOutput(`error: ${failure.message}`);
    console.log(`${result.status}${result.fileCount === undefined ? '' : `: ${result.fileCount} files checked`}`);
  }
  process.exitCode = result.status === 'failed' ? 2 : result.status === 'findings' ? 1 : 0;
}
function rootOf(command: Command, git = false): string {
  const globals = command.optsWithGlobals();
  json = globals.json ?? false;
  const root = projectRoot(globals.project);
  if (git) {
    const result = spawnSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr.trim());
    if (realpathSync(result.stdout.trim()) !== root) throw new Error('--project must name the Git worktree root');
  }
  return root;
}
const program = new Command().name('repo-seed').description('Initialize and maintain project knowledge').version('0.1.0')
  .option('--project <dir>', 'Project directory', process.cwd()).option('--json', 'Output one JSON result')
  .exitOverride().configureOutput({ writeErr: () => {} });
program.command('init').option('--pack <name>', 'Starter pack').option('--dry-run', 'Plan without writing')
  .action((options, command) => output(seed(rootOf(command), options)));
program.command('lint').argument('[path]', 'Project-relative file or directory').option('--base <commit>', 'Trusted pre-change archive baseline')
  .action((path, options, command) => output(lint(rootOf(command), path, options.base)));
const i18n = program.command('i18n').description('Maintain reviewed bilingual pairs');
i18n.command('check').argument('[pairs...]', 'Pair files').option('--cached', 'Check exact staged bytes').option('--list', 'List corpus state without failing for drift')
  .action((pairs, options, command) => output(checkPairing(rootOf(command, options.cached), [...(options.cached ? ['--cached'] : []), ...(options.list ? ['--list'] : []), ...pairs]), true));
i18n.command('confirm').argument('[pairs...]', 'Reviewed pair files').option('--all', 'Confirm all complete pairs')
  .action((pairs, options, command) => output(checkPairing(rootOf(command, true), ['--write', ...(options.all ? ['--all'] : []), ...pairs]), true));
i18n.command('brief').argument('[pairs...]', 'Pair files').option('--apply', 'Apply eligible shared code-fence changes')
  .action((pairs, options, command) => output(translationBrief(rootOf(command, true), [...(options.apply ? ['--apply'] : []), ...pairs]), true));
i18n.command('check-prompt').option('--snapshot', 'Print the rendered request and recorded response')
  .action((options, command) => {
    const result = checkTranslationPrompt(rootOf(command), packagePath(''), options.snapshot);
    if (options.snapshot && !json && result.status === 'passed') process.stdout.write(result.output!.join(''));
    else output(result);
  });
i18n.command('merge').argument('[files...]', 'Git driver: ancestor current other repository-path').option('--resolve', 'Resolve safe pairing records in the index').option('--probe', 'Check driver runtime availability')
  .action((files, options, command) => {
    try {
      if (command.optsWithGlobals().json) throw new Error('Git merge protocol does not accept --json');
      if ((options.resolve || options.probe) && files.length || options.resolve && options.probe) throw new Error('Use one merge mode');
      const root = rootOf(command, !options.probe);
      const paths = mergePairing(root, options.probe ? ['--probe'] : options.resolve ? ['--resolve'] : files);
      if (options.resolve) for (const path of paths) console.log(`merge-translation-pairing: resolved ${path}`);
    } catch (error) {
      console.error(`merge-translation-pairing: ${message(error)}`);
      console.error('Resolve owner conflicts, then run `repo-seed i18n confirm <pair>`; use `repo-seed i18n merge --resolve` for other safe records.');
      process.exitCode = 1;
    }
  });
program.command('notes').command('seal').requiredOption('--base <commit>', 'Trusted pre-change archive baseline')
  .action((options, command) => output(checkArchive(rootOf(command, true), true, options.base)));
program.command('docs').command('budgets').option('--list', 'Report word usage without failing for excess')
  .action((options, command) => output(checkBudgets(rootOf(command), options.list)));
try {
  if (process.argv.length === 2) throw new Error('Specify a command; see repo-seed --help');
  program.parse();
} catch (error) {
  if (!(error instanceof CommanderError && error.exitCode === 0)) output({ status: 'failed', failures: [{ message: message(error) }] });
}
