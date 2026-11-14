import { changeScope } from './foundation/workspace/change-scope.ts';
import { pairingRequest, type PairingOptions } from './cli-requests.ts';
import { builtins, capabilities } from './builtins.ts';
import type { HostConfig } from './foundation/module.ts';
import { wikiSettings } from './modules/wiki/module.ts';
import { z } from 'zod';
import { CONFIG_PATH, configuredAncestor, readConfiguration } from './foundation/workspace/config.ts';
import { readMaterials } from './foundation/adoption/materials.ts';
import { foundationResources } from './foundation/adoption/plan.ts';
import { initializationGuidance } from './foundation/adoption/guidance.ts';
import { resourceDifferences } from './foundation/adoption/diff.ts';
import { isTranslationPairingManifestExcluded, isTranslationScopeFile, parseTranslationPairingManifest } from './foundation/i18n/translation-pairing.ts';
import { yamlData } from './foundation/formats/yaml.ts';
import { configurationBytes, integrateRootResources, readRootEntry } from './foundation/adoption/root-integration.ts';
import { runChecks } from './foundation/checks/run.ts';
import { wikiResources } from './modules/wiki/resources.ts';
import { noteResources } from './modules/notes/resources.ts';

import { packagePath } from './package-path.ts';
import { Command, CommanderError } from 'commander';
import { spawnSync } from 'node:child_process';
import { lstatSync, realpathSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { commandArgument, inside, projectRoot, projectPath } from './foundation/workspace/paths.ts';
import { checkPairing } from './foundation/i18n/verify-translation-pairing.ts';
import { translationBrief } from './foundation/i18n/gen-translation-brief.ts';
import { mergePairing, type PairingMergeRequest } from './foundation/i18n/merge-translation-pairing.ts';
import { checkTranslationPrompt } from './foundation/i18n/verify-translation-prompt.ts';
import { sealNotes } from './seal-notes.ts';
import { checkBudgets } from './foundation/checks/docs/verify-doc-budgets.ts';
import { checkResult, message, type InitGuidance, type Result } from './foundation/result.ts';

const checkSelection = z.array(z.enum([...capabilities.keys()])).min(1);
const fields: Record<string, z.ZodType> = Object.assign({}, ...builtins.map(module => module.config?.fields));
const schema = z.object({ checks: checkSelection.default(['wiki']), ...fields, docs: z.unknown().optional(), i18n: z.unknown().optional() }).strict().superRefine((config, context) => {
  for (const module of builtins) module.config?.refine?.(config, context);
});
type Config = HostConfig;
function projectHint(root: string): string {
  const parent = configuredAncestor(root);
  return parent ? `Existing project at ${parent}; run from it or use --project ${commandArgument(parent)}.`
    : 'Start with repo-seed init for docs; choose --pack codebase-wiki for docs and Wiki.';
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
    const legacyPackOwner = builtins.find(module => module.config?.pack);
    const owner = packModule ?? legacyPackOwner;
    const checks = selection ?? (pack !== undefined && owner ? ['docs', owner.id] : ['docs']);
    for (const id of checks) {
      const required = capabilities.get(id)!.config?.pack;
      if (required && required !== pack) throw new Error(`${id === 'wiki' ? 'Wiki' : id} selection requires --pack ${required}`);
    }
    if (pack !== undefined && (!owner || !checks.includes(owner.id))) throw new Error(owner ? `A Pack requires ${owner.id} in --checks` : `Unknown Pack: ${pack}`);
    config = schema.parse({ checks, ...Object.assign({}, ...checks.map(id => capabilities.get(id)?.config?.defaults)) });
  } else {
    config = schema.parse(input);
    if (selection && (selection.length !== new Set(config.checks).size || selection.some(check => !config.checks.includes(check)))) {
      throw new Error(`${CONFIG_PATH}: --checks conflicts with existing selection; review and edit the configuration before init`);
    }
  }
  if (pack !== undefined && (pack !== config.pack || !builtins.some(module => module.config?.pack === pack && config.checks.includes(module.id)))) throw new Error(`Pack conflicts with configuration: ${pack}`);
  for (const module of builtins) module.config?.validate(root, config, readOnly);
  return { config, fresh };
}

function seed(root: string, options: { pack?: string; checks?: string; dryRun?: boolean; agentEntry?: boolean }, implicitProject: boolean): Result {
  let guidance: InitGuidance | undefined;
  const result = integrateRootResources(root, () => {
    const configurationBefore = configurationBytes(root);
    const { config, fresh } = loadConfig(root, { pack: options.pack, checks: options.checks, initialize: true });
    if (fresh && implicitProject && configuredAncestor(root)) throw new Error(projectHint(root));
    const packageRoot = packagePath('');
    const materials = config.checks.some(check => check !== 'wiki') ? readMaterials(packageRoot, config.checks) : new Map<string, Buffer>();
    const notes = config.checks.includes('notes') ? noteResources(root) : new Map<string, Buffer>();
    const wiki = config.checks.includes('wiki') ? wikiResources(packageRoot, wikiSettings(config).content!.dir) : undefined;
    const foundation = foundationResources({ ...config, schemas: wikiSettings(config).schemas }, fresh, materials, wiki?.documentPatterns ?? []);
    const resources = new Map<string, string | Buffer>([[CONFIG_PATH, foundation.get(CONFIG_PATH)!]]);
    for (const [path, bytes] of wiki?.files ?? []) resources.set(path, bytes);
    for (const [path, bytes] of foundation) if (path !== CONFIG_PATH) resources.set(path, bytes);
    for (const [path, bytes] of notes) resources.set(path, bytes);
    const effective = fresh ? yamlData(foundation.get(CONFIG_PATH)!.toString(), CONFIG_PATH) as Config : config;
    guidance = initializationGuidance(root, packageRoot, { ...effective, content: wikiSettings(effective).content });
    let paired = false;
    if (options.agentEntry !== false && config.checks.includes('i18n')) {
      const manifest = parseTranslationPairingManifest(effective.i18n);
      paired = isTranslationScopeFile('AGENTS.md', manifest) && !isTranslationPairingManifestExcluded('AGENTS.md', manifest);
    }
    const entry = readRootEntry(root, guidance.rootInstructions.snippet, paired, options.agentEntry === false);
    if (options.agentEntry !== false) guidance.nextSteps[1] = 'Confirm that your Agent reads AGENTS.md and follows its selected methods within the host policies.';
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
  return resourceDifferences(root, packageRoot, config.checks, () => {
    const sources = new Map<string, string>();
    const files = config.checks.some(check => check !== 'wiki') ? readMaterials(packageRoot, config.checks, sources) : new Map<string, Buffer>();
    files.delete(CONFIG_PATH);
    const customInputs: { kind: string; path: string }[] = [];
    if (config.checks.includes('i18n')) {
      const inputs = parseTranslationPairingManifest(config.i18n);
      for (const kind of ['terminology', 'prompt'] as const) {
        if (inputs[kind] === undefined) continue;
        const defaultPath = `.agents/references/i18n/${kind === 'prompt' ? 'translation-prompt' : kind}.md`;
        if (resolve(root, inputs[kind]) !== resolve(root, defaultPath)) customInputs.push({ kind, path: inputs[kind] });
      }
    }
    if (config.checks.includes('wiki')) {
      for (const [path, bytes] of wikiResources(packageRoot, wikiSettings(config).content!.dir).files) {
        const packPath = relative(wikiSettings(config).content!.dir, path);
        if (path !== '.agents/references/okf.md' && !packPath.split(sep).includes('.belveth')) continue;
        files.set(path, bytes);
        sources.set(path, join(packageRoot, path === '.agents/references/okf.md' ? 'assets/references/okf.md' : join('assets/wiki', packPath)));
      }
    }
    return { files, sources, customInputs };
  }, requested);
}

function pairing(root: string, mode: 'check' | 'confirm', pairs: string[], options: PairingOptions): Result {
  let request: ReturnType<typeof pairingRequest>;
  try { request = pairingRequest(mode, pairs, options); }
  catch (error) { return checkResult('translation-pairing', [], [`verify-translation-pairing: ${message(error)}`], [], 2); }
  return checkPairing(root, request);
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
        if (!result.agentEntry || result.agentEntry.action === 'skip') console.log(`\nRoot instructions (${result.guidance.rootInstructions.path}; review and merge manually):\n\n${result.guidance.rootInstructions.snippet}`);
        console.log(`\n${result.dryRun ? 'After creating resources, next steps' : 'Next steps'}:`);
        result.guidance.nextSteps.forEach((step, index) => console.log(`${index + 1}. ${step}`));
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
function rootOf(command: Command, git = false): string {
  const globals = command.optsWithGlobals();
  json = globals.json ?? false;
  const root = projectRoot(globals.project);
  // This standalone CLI owns its process environment. Git merge drivers retain
  // Git's temporary index and object context. Ordinary operations use the
  // selected worktree's context, retaining its index.lock during commit hooks.
  const repositoryContext = ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY',
    'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_SHALLOW_FILE', 'GIT_GRAFT_FILE', 'GIT_REPLACE_REF_BASE', 'GIT_NO_REPLACE_OBJECTS',
    'GIT_PREFIX', 'GIT_IMPLICIT_WORK_TREE'];
  if (command.name() !== 'merge' && (git || repositoryContext.some(key => process.env[key] !== undefined))) {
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
const program = new Command().name('repo-seed').description('Initialize and maintain project knowledge').version('0.1.0')
  .option('--project <dir>', 'Project directory', process.cwd()).option('--json', 'Output one JSON result')
  .exitOverride().configureOutput({ writeErr: () => {} })
  .addHelpText('after', '\nStart with init for existing docs, or init --pack codebase-wiki for docs and Wiki.\nChoose Notes or i18n explicitly with init --checks docs,notes or docs,i18n.');
program.command('init').description('Adopt resources and append root instructions while preserving host content').option('--checks <names>', 'Comma-separated docs,wiki,notes,i18n for first adoption').option('--pack <name>', 'Starter pack').option('--dry-run', 'Plan without writing').option('--no-agent-entry', 'Deliver resources only; retain manual root integration')
  .action((options, command) => output(seed(rootOf(command), options, command.getOptionValueSourceWithGlobals('project') !== 'cli')));
program.command('change-scope').description('Report the committed range and local Git layers as JSON')
  .requiredOption('--base <ref>', 'Verified review base').option('--head <ref>', 'Verified review head', 'HEAD')
  .action((options, command) => console.log(JSON.stringify(changeScope(rootOf(command), options.base, options.head), null, 2)));
program.command('lint').description('Check the configured host documents and knowledge').argument('[path]', 'Project-relative file or directory').option('--base <commit>', 'Trusted pre-change archive baseline')
  .action((path, options, command) => output(lint(rootOf(command), path, options.base), false, true));
program.command('resources').description('Review adopted static resources').command('diff').description('Read-only comparison with the current package projection').argument('[path]', 'Known project-relative resource file')
  .action((path, _options, command) => output(resourcesDiff(rootOf(command), path)));
const i18n = program.command('i18n').description('Maintain reviewed bilingual pairs');
i18n.command('check').argument('[pairs...]', 'Pair files').option('--cached', 'Check exact staged bytes').option('--list', 'List corpus state without failing for drift')
  .action((pairs, options, command) => output(pairing(rootOf(command, options.cached), 'check', pairs, options), true));
i18n.command('confirm').argument('[pairs...]', 'Reviewed pair files').option('--all', 'Confirm all complete pairs')
  .action((pairs, options, command) => output(pairing(rootOf(command, true), 'confirm', pairs, options), true));
i18n.command('brief').argument('[pairs...]', 'Pair files').option('--apply', 'Apply eligible shared code-fence changes')
  .action((pairs, options, command) => output(translationBrief(rootOf(command, true), { pairs, apply: options.apply }), true));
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
      let request: PairingMergeRequest;
      if (options.probe) request = { mode: 'probe' };
      else if (options.resolve) request = { mode: 'resolve' };
      else {
        if (files.length !== 4) throw new Error('merge-driver mode requires <ancestor> <current> <other> <repository-path>');
        const [ancestor, current, other, path] = files as [string, string, string, string];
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
program.command('notes').command('seal').requiredOption('--base <commit>', 'Trusted pre-change archive baseline')
  .action((options, command) => {
    const root = rootOf(command, true);
    output(sealNotes(root, options.base, loadConfig(root).config));
  });
program.command('docs').command('budgets').option('--list', 'Report word usage without failing for excess')
  .action((options, command) => output(checkBudgets(rootOf(command), options.list)));
try {
  if (process.argv.length === 2) program.help();
  program.parse();
} catch (error) {
  if (!(error instanceof CommanderError && error.exitCode === 0)) output({ status: 'failed', failures: [{ message: message(error) }] });
}
