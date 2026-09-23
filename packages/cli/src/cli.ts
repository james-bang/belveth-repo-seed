import { Command, CommanderError } from 'commander';
import { projectRoot } from './config.ts';
import { seed } from './seed.ts';
import { lint } from './lint.ts';
import { message, type Result } from './result.ts';

let json = process.argv.includes('--json');
function output(result: Result) {
  if (json) console.log(JSON.stringify(result));
  else {
    for (const item of result.entries ?? []) console.log(`${item.action}\t${item.path}`);
    for (const item of result.diagnostics ?? []) console.log(`${item.file}:${item.line}:${item.column} ${item.source}/${item.code}: ${item.message}`);
    for (const failure of result.failures) console.log(`error: ${failure.message}`);
    console.log(`${result.status}${result.fileCount === undefined ? '' : `: ${result.fileCount} documents checked`}`);
  }
  process.exitCode = result.status === 'failed' ? 2 : result.status === 'findings' ? 1 : 0;
}
const program = new Command().name('bv').description('Initialize and lint a source-grounded knowledge base').version('0.1.0')
  .option('--project <dir>', 'Project directory', process.cwd()).option('--json', 'Output one JSON result')
  .exitOverride().configureOutput({ writeErr: () => {} });
program.command('seed').option('--pack <name>', 'Starter pack').option('--dry-run', 'Plan without writing')
  .option('--skills-dir <path>', 'Project-relative Skills location')
  .action((options, command) => {
    const globals = command.optsWithGlobals(); json = globals.json ?? false;
    output(seed(projectRoot(globals.project), options));
  });
program.command('lint').argument('[path]', 'Project-relative file or directory')
  .action((path, _options, command) => {
    const globals = command.optsWithGlobals(); json = globals.json ?? false;
    output(lint(projectRoot(globals.project), path));
  });
try {
  if (process.argv.length === 2) throw new Error('Specify seed or lint; see bv --help');
  program.parse();
} catch (error) {
  if (!(error instanceof CommanderError && error.exitCode === 0)) output({ status: 'failed', failures: [{ message: message(error) }] });
}
