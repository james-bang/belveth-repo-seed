import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import commands from './commands.json' with { type: 'json' };

const args = process.argv.slice(2);
let project = process.cwd();
if (args[0] === '--project') {
  args.shift();
  const value = args.shift();
  if (!value || value.startsWith('-')) {
    console.error('bv-legacy: --project requires a directory');
    process.exit(2);
  }
  project = resolve(value);
}
const command = args.shift();
if (command === '--help' || command === '-h' || command === undefined) {
  console.log('Usage: bv-legacy [--project <directory>] <command> [arguments]\n\n' + Object.keys(commands).join('\n'));
  process.exit(0);
}
if (!Object.hasOwn(commands, command)) {
  console.error(`bv-legacy: unknown command ${JSON.stringify(command)}; use --help`);
  process.exit(2);
}
try {
  project = realpathSync(project);
  const needsGit = ['gen-translation-brief', 'verify-archived-agent-notes'].includes(command)
    || (command === 'verify-translation-pairing' && args.some(arg => arg === '--write' || arg === '--cached'))
    || (command === 'merge-translation-pairing' && args[0] !== '--probe');
  if (needsGit) {
    const git = spawnSync('git', ['-C', project, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' });
    if (git.error) throw git.error;
    if (git.status !== 0) throw new Error(git.stderr.trim());
    if (realpathSync(git.stdout.trim()) !== project) throw new Error('--project must name the Git worktree root');
  }
  const entry = fileURLToPath(new URL(`./commands/${command}.js`, import.meta.url));
  const result = spawnSync(process.execPath, [entry, ...args], { cwd: project, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.signal) throw new Error(`${command} terminated by ${result.signal}`);
  process.exitCode = result.status;
} catch (error) {
  console.error(`bv-legacy: ${error.message}`);
  process.exitCode = 2;
}
