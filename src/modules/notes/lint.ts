import { noteRecordSource } from './record-files.ts';
import { relative, resolve } from 'node:path';
import { inside } from '../../../foundation/src/workspace/paths.ts';
import { checkNoteTree } from './verify-agent-note-classification.ts';
import { checkNoteFormat } from './verify-agent-note-format.ts';
import { checkArchive } from './verify-archived-agent-notes.ts';

export function noteChecks(root: string, target?: string, base?: string) {
  const tree = checkNoteTree(root);
  const notes = tree.files!.filter(file => !target || inside(target, resolve(root, file)) || file === noteRecordSource(relative(root, target)));
  const noteRoot = resolve(root, '.agents/notes');
  const applicable = !target || notes.length > 0 || inside(noteRoot, target) || inside(target, noteRoot);
  const operations = applicable ? [() => tree, () => checkNoteFormat(root, target ? notes : undefined)] : [];
  // Frozen history remains a global invariant for local lint requests.
  operations.push(() => checkArchive(root, false, base));
  return { applicable, operations };
}
