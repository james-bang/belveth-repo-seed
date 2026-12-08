import { initialResources, staticProjection } from './delivery.ts';
import { changeScope } from '../modules/workspace/src/change-scope.ts';
import { builtins, capabilities, defaultChecks, hostGuidance } from './builtins.ts';
import type { HostConfig } from '../modules/module.ts';
import { z } from 'zod';
import { CONFIG_PATH, configuredAncestor, readConfiguration } from '../modules/workspace/src/config.ts';
import { initialConfiguration } from '../modules/adoption/src/plan.ts';
import { resourceDifferences } from '../modules/adoption/src/diff.ts';
import { yamlData } from '../modules/formats/src/yaml.ts';
import { configurationBytes, integrateRootResources, readRootEntry } from '../modules/adoption/src/root-integration.ts';
import { runChecks } from './checks.ts';

import { packagePath } from './package-path.ts';
import { Command, CommanderError } from 'commander';
import { spawnSync } from 'node:child_process';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { commandArgument, inside, projectRoot, projectPath } from '../modules/workspace/src/paths.ts';
import { message, type InitGuidance, type Result } from '../modules/result.ts';

const packageManifest: unknown = JSON.parse(readFileSync(packagePath('package.json'), 'utf8'));
const { version: packageVersion } = z.object({ version: z.string() }).parse(packageManifest);
const checkSelection = z.array(z.enum([...capabilities.keys()])).min(1);
const hasWiki = capabilities.has('wiki');
const availableChecks = [...capabilities.keys()].join(', ');
const wikiHint = hasWiki ? ' Choose --pack codebase-wiki to add Wiki.' : '';
const startHint = (defaultChecks.length ? 'Start with repo-seed init for existing docs.' : 'Choose capabilities with repo-seed init --checks.') + wikiHint;
const fields: Record<string, z.ZodType> = Object.assign({}, ...builtins.map(module => module.config?.fields));
const schema = z.object({ checks: checkSelection, ...fields }).strict().superRefine((config, context) => {
  for (const module of builtins) module.config?.refine?.(config, context);
});
type Config = HostConfig;
function projectHint(root: string): string {
  const parent = configuredAncestor(root);
  return parent ? `Existing project at ${parent}; run from it or use --project ${commandArgument(parent)}.`
    : startHint;
}
function loadConfig(root: string, options: { pack?: string; checks?: string; initialize?: boolean; readOnly?: boolean } = {}): { config: Config; fresh: boolean } {
  const { pack, checks: requestedChecks, initialize = false, readOnly = false } = options;
  const input = readConfiguration(root);
  const fresh = input === undefined;
  const selection = requestedChecks === undefined ? undefined
    : [...new Set(checkSelection.parse(requestedChecks.split(',').map(value => value.trim())))];
  if (fresh && !initialize) throw new Error(`No configuration at ${CONFIG_PATH}. ${projectHint(root)}`);
  let config: Config;
  if (fresh) {
    const packModule = pack === undefined ? undefined : builtins.find(module => module.config?.pack === pack);
    if (pack !== undefined && !packModule) throw new Error(`Unknown Pack: ${pack}`);
    const checks = selection ?? (packModule ? [...defaultChecks, packModule.id] : defaultChecks);
    if (!checks.length) throw new Error(`Choose --checks from: ${availableChecks}`);
    for (const id of checks) {
      const required = capabilities.get(id)!.config?.pack;
      if (required && required !== pack) throw new Error(`${id === 'wiki' ? 'Wiki' : id} selection requires --pack ${required}`);
    }
    if (packModule && !checks.includes(packModule.id)) throw new Error(`A Pack requires ${packModule.id} in --checks`);
    config = schema.parse({ checks, ...Object.assign({}, ...checks.map(id => capabilities.get(id)?.config?.defaults)) });
  } else {
    config = schema.parse(input);
    if (selection && (selection.length !== new Set(config.checks).size || selection.some(check => !config.checks.includes(check)))) {
      throw new Error(`${CONFIG_PATH}: --checks conflicts with existing selection; review and edit the configuration before init`);
    }
  }
  if (pack !== undefined && (pack !== config.pack || !builtins.some(module => module.config?.pack === pack && config.checks.includes(module.id)))) throw new Error(`Pack conflicts with configuration: ${pack}`);
  for (const module of builtins) module.config?.validate?.(root, config, readOnly);
  return { config, fresh };
}

function seed(root: string, options: { pack?: string; checks?: string; dryRun?: boolean; agentEntry?: boolean }, implicitProject: boolean): Result {
  const manual = options.agentEntry === false;
  let guidance: InitGuidance | undefined;
  const result = integrateRootResources(root, () => {
    const configurationBefore = configurationBytes(root);
    const { config, fresh } = loadConfig(root, { pack: options.pack, checks: options.checks, initialize: true });
    if (fresh && implicitProject && configuredAncestor(root)) throw new Error(projectHint(root));
    const packageRoot = packagePath('');
    const projection = staticProjection(root, packageRoot, config);
    const initial = initialConfiguration(config, fresh, projection.documentPatterns, builtins);
    const effective = fresh ? yamlData(initial, CONFIG_PATH) as Config : config;
    for (const id of effective.checks) capabilities.get(id)!.config?.validateInit?.(effective);
    const resources = initialResources(root, config, projection.files, initial);
    const { guidanceFor, rootEntry } = hostGuidance(root, packageRoot, effective);
    guidance = guidanceFor('manual');
    const paired = !manual && builtins.some(module => effective.checks.includes(module.id) && module.pairsRootEntry?.(effective));
    const entry = readRootEntry(root, rootEntry, paired, manual);
    if (!manual) guidance = guidanceFor('auto');
    return { files: resources, root: entry, configurationBefore };
  }, options.dryRun);
  if (guidance) result.guidance = guidance;
  return result;
}

function lint(root: string, requested?: string, base?: string): Result {
  return runChecks([() => {
    const { config } = loadConfig(root);
    const target = requested === undefined ? undefined : projectPath(root, requested);
    if (target) lstatSync(target);
    let applicable = !target;
    const operations = [...new Set(config.checks)].map(check => () => {
      const select = capabilities.get(check)!.checks;
      if (!select) return runChecks([]);
      const selected = select(root, config, target, base);
      applicable ||= selected.applicable;
      return runChecks(selected.operations);
    });
    operations.push(() => {
      if (!applicable) throw new Error('No applicable files in the requested lint scope');
      return { status: 'passed', failures: [] } as Result;
    });
    return runChecks(operations);
  }]);
}

function resourcesDiff(root: string, requested?: string): Result {
  const { config } = loadConfig(root, { readOnly: true });
  const packageRoot = packagePath('');
  return resourceDifferences(root, packageVersion, config.checks, () => {
    const projection = staticProjection(root, packageRoot, config);
    const sources = projection.comparable;
    const files = new Map([...sources.keys()].map(path => [path, projection.files.get(path)!]));
    const customInputs = builtins.flatMap(module =>
      config.checks.includes(module.id) ? module.resourceDiffInputs?.(root, config) ?? [] : []);
    return { files, sources, customInputs };
  }, requested);
}

let json = process.argv.includes('--json');
function output(result: Result, errorsToStderr = false, coverage = false) {
  if (json) console.log(JSON.stringify(result));
  else {
    if (result.entries) {
      if (result.guidance) {
        console.log(`Project: ${result.guidance.project}\nSelected checks: ${result.guidance.checks.join(', ')}`);
      }
      const count = (action: string) => result.entries!.filter(entry => entry.action === action).length;
      console.log(`${result.dryRun ? 'Preview (no files written)' : 'Resource delivery'}: ${count('created')} created, ${count('preserve')} preserved, ${count('create')} ${result.dryRun ? 'planned' : 'pending'}`);
      if (result.agentEntry) {
        const entry = result.agentEntry;
        const action = entry.written ? entry.action === 'create' ? 'created' : 'appended'
          : ['create', 'append'].includes(entry.action) ? result.dryRun ? `would ${entry.action}` : `not written (planned ${entry.action})` : entry.action;
        console.log(`Root instructions: ${action} (${entry.path})${entry.reason ? '; ' + entry.reason : ''}`);
        if (entry.diff && (result.dryRun || entry.action === 'review')) console.log(entry.diff);
      }
      if (result.status === 'failed') {
        for (const entry of result.entries.filter(entry => entry.action === 'created')) console.log(`created\t${entry.path}`);
        console.log('Resolve the error and retry init. Delivery is incomplete.');
      } else if (result.guidance) {
        if (result.guidance.rootInstructions.snippet && (!result.agentEntry || result.agentEntry.action === 'skip')) console.log(`\nRoot instructions (${result.guidance.rootInstructions.path}; review and merge manually):\n\n${result.guidance.rootInstructions.snippet}`);
        console.log(`\n${result.dryRun ? 'After creating resources, next steps' : 'Next steps'}:`);
        const { prepare, modules, finish } = result.guidance.nextSteps;
        console.log('\nPrepare');
        for (const step of prepare) console.log(`  - ${step}`);
        if (modules.length) {
          const tasks = modules.map(({ id, steps }) => [`  ${id}`, ...steps.map(step => `    - ${step}`)].join('\n'));
          console.log(`\nModule tasks\n${tasks.join('\n\n')}`);
        }
        console.log('\nVerify and commit');
        for (const step of finish) console.log(`  - ${step}`);
      }
    }
    if (coverage && result.ran) console.log(`Checks run: ${result.ran.length ? result.ran.join(', ') : 'none'}`);
    for (const line of result.output ?? []) console.log(line);
    const diagnosticOutput = errorsToStderr ? console.error : console.log;
    for (const diagnostic of result.diagnostics ?? []) diagnosticOutput(`${diagnostic.file}:${diagnostic.line}:${diagnostic.column} ${diagnostic.source}/${diagnostic.code}: ${diagnostic.message}`);
    for (const failure of result.failures) diagnosticOutput(`error: ${failure.message}`);
    console.log(`${result.status}${result.fileCount === undefined ? '' : `: ${result.fileCount} files checked`}`);
  }
  process.exitCode = result.status === 'failed' ? 2 : result.status === 'findings' ? 1 : 0;
}
function rootOf(command: Command, git = false, gitContext?: 'inherit'): string {
  const globals = command.optsWithGlobals();
  json = globals.json ?? false;
  const root = projectRoot(globals.project);
  // This standalone CLI owns its process environment. Git merge drivers retain
  // Git's temporary index and object context. Ordinary operations use the
  // selected worktree's context, retaining its index.lock during commit hooks.
  const repositoryContext = ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY',
    'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_SHALLOW_FILE', 'GIT_GRAFT_FILE', 'GIT_REPLACE_REF_BASE', 'GIT_NO_REPLACE_OBJECTS',
    'GIT_PREFIX', 'GIT_IMPLICIT_WORK_TREE'];
  if (gitContext !== 'inherit' && (git || repositoryContext.some(key => process.env[key] !== undefined))) {
    const index = process.env.GIT_INDEX_FILE;
    const local = spawnSync('git', ['rev-parse', '--local-env-vars'], { encoding: 'utf8' });
    if (local.error) throw local.error;
    if (local.status !== 0) throw new Error(local.stderr.trim());
    for (const key of local.stdout.trim().split('\n')) delete process.env[key];
    if (index !== undefined) {
      const directory = spawnSync('git', ['-C', root, 'rev-parse', '--absolute-git-dir'], { encoding: 'utf8' });
      if (directory.error) throw directory.error;
      if (directory.status === 0 && inside(directory.stdout.trim(), resolve(root, index))) {
        process.env.GIT_INDEX_FILE = index;
      }
    }
  }
  if (git) {
    const result = spawnSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr.trim());
    if (realpathSync(result.stdout.trim()) !== root) throw new Error('--project must name the Git worktree root');
  }
  return root;
}
const program = new Command().name('repo-seed').description('Initialize and maintain project knowledge').version(packageVersion)
  .option('--project <dir>', 'Project directory', process.cwd()).option('--json', 'Output one JSON result')
  .exitOverride().configureOutput({ writeErr: () => {} })
  .addHelpText('after', '\n' + startHint.replace('repo-seed init for existing docs', 'init for existing docs')
    + (capabilities.has('docs') && capabilities.has('i18n') ? '\nFor bilingual maintenance use init --checks docs,i18n.' : '')
    + '\nAvailable capabilities: ' + availableChecks + '.');
program.command('init').description('Adopt resources and append root instructions while preserving host content').option('--checks <names>', 'Comma-separated capabilities for first adoption: ' + [...capabilities.keys()].join(',')).option('--pack <name>', 'Starter pack').option('--dry-run', 'Plan without writing').option('--no-agent-entry', 'Deliver resources only; retain manual root integration')
  .action((options, command) => output(seed(rootOf(command), options, command.getOptionValueSourceWithGlobals('project') !== 'cli')));
program.command('change-scope').description('Report the committed range and local Git layers as JSON')
  .requiredOption('--base <ref>', 'Verified review base').option('--head <ref>', 'Verified review head', 'HEAD')
  .action((options, command) => console.log(JSON.stringify(changeScope(rootOf(command), options.base, options.head), null, 2)));
program.command('lint').description('Check the configured host documents and knowledge').argument('[path]', 'Project-relative file or directory').option('--base <commit>', 'Trusted pre-change archive baseline')
  .action((path, options, command) => output(lint(rootOf(command), path, options.base), false, true));
program.command('resources').description('Review adopted static resources').command('diff').description('Read-only comparison with the current package projection').argument('[path]', 'Known project-relative resource file')
  .action((path, _options, command) => output(resourcesDiff(rootOf(command), path)));
for (const module of builtins) module.commands?.(program, { packageRoot: packagePath(''), rootOf, config: root => loadConfig(root).config, output });
try {
  if (process.argv.length === 2) program.help();
  program.parse();
} catch (error) {
  if (!(error instanceof CommanderError && error.exitCode === 0)) output({ status: 'failed', failures: [{ message: message(error) }] });
}
