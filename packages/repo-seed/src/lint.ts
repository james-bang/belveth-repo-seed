import { lstatSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { loadConfig } from './foundation/config/load.ts'
import { projectPath, inside } from './foundation/repository/paths.ts';
import { lintWiki } from './modules/wiki/lint.ts';
import { markdownFiles } from './foundation/checks/docs/markdown-scope.ts';
import { checkLinks } from './foundation/checks/docs/verify-md-links.ts';
import { checkWrap } from './foundation/checks/docs/verify-md-wrap.ts';
import { checkBudgets } from './foundation/checks/docs/verify-doc-budgets.ts';
import { checkSkillMetadata } from './foundation/skills/verify-skill-invocation-metadata.ts';
import { checkNoteTree } from './modules/notes/verify-agent-note-classification.ts';
import { checkNoteFormat } from './modules/notes/verify-agent-note-format.ts';
import { checkArchive } from './modules/notes/verify-archived-agent-notes.ts';
import { checkPairing } from './foundation/i18n/verify-translation-pairing.ts';
import { parseTranslationPairingManifest, translationScopeFiles, pairAnchorOfArgument, isTranslationScopeFile, isTranslationPairingManifestExcluded } from './foundation/i18n/translation-pairing.ts';
import { message, type Result } from './foundation/diagnostics/result.ts';

/** Run declared checks independently so an execution failure does not hide other diagnostics. */
export function lint(root: string, requested?: string, base?: string): Result {
  const result: Result = { status: 'passed', failures: [], diagnostics: [], ran: [], files: [], output: [] };
  const collect = (operation: () => Result) => {
    try {
      const current = operation();
      result.failures.push(...current.failures);
      result.diagnostics!.push(...current.diagnostics ?? []);
      result.ran!.push(...current.ran ?? []);
      result.files!.push(...current.files ?? []);
      result.output!.push(...current.output ?? []);
      if (current.status === 'failed' || current.status === 'findings' && result.status === 'passed') result.status = current.status;
    } catch (error) { result.status = 'failed'; result.failures.push({ message: message(error) }); }
  };
  collect(() => {
    const { config } = loadConfig(root);
    const target = requested === undefined ? undefined : projectPath(root, requested);
    if (target) lstatSync(target);
    const selected = (file: string) => !target || inside(target, resolve(root, file));
    let applicable = !target;
    for (const check of [...new Set(config.checks)]) {
      collect(() => {
        if (check === 'wiki') {
          const content = projectPath(root, config.content!.dir);
          if (target && !inside(content, target) && !inside(target, content)) return { status: 'passed', failures: [] };
          applicable = true;
          return lintWiki(root, target && inside(content, target) ? relative(root, target) : undefined);
        }
        if (check === 'docs') {
          const files = markdownFiles(root).map(file => relative(root, file.abs)).filter(selected);
          if (target && !files.length) return { status: 'passed', failures: [] };
          applicable = true;
          for (const operation of [() => checkLinks(root, files), () => checkWrap(root, files), () => checkBudgets(root, false, target ? files : undefined), () => checkSkillMetadata(root, target ? files : undefined)]) collect(operation);
        } else if (check === 'notes') {
          const tree = checkNoteTree(root);
          const notes = tree.files!.filter(file => selected(file) || target && ['.zh.md', '.i18n.yaml'].some(suffix => file.replace(/\.md$/, suffix) === relative(root, target)));
          if (!target || notes.length || inside(resolve(root, '.agents/notes'), target) || inside(target, resolve(root, '.agents/notes'))) {
            applicable = true;
            collect(() => tree);
            collect(() => checkNoteFormat(root, target ? notes : undefined));
          }
          // Frozen history is a repository-wide invariant even for a local lint request.
          collect(() => checkArchive(root, false, base));
        } else if (check === 'i18n') {
          if (!target) { applicable = true; return checkPairing(root); }
          const manifest = parseTranslationPairingManifest(readFileSync(projectPath(root, '.agents/config/i18n/translation-pairing.manifest.json'), 'utf8'));
          const anchors = [...new Set(translationScopeFiles(root, manifest).filter(selected).map(pairAnchorOfArgument))].filter(path => isTranslationScopeFile(path, manifest) && !isTranslationPairingManifestExcluded(path, manifest));
          if (anchors.length) { applicable = true; return checkPairing(root, anchors); }
        }
        return { status: 'passed', failures: [] };
      });
    }
    if (!applicable) throw new Error('No applicable files in the requested lint scope');
    return { status: 'passed', failures: [] };
  });
  result.files = [...new Set(result.files)].sort();
  result.fileCount = result.files.length;
  result.ran = [...new Set(result.ran)];
  return result;
}
