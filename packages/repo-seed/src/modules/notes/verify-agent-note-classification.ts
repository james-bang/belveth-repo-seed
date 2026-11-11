import { resolve } from 'node:path'
import { walkAgentNoteTree } from './agent-note-tree.ts'
import { checkResult } from '../../foundation/diagnostics/result.ts'

export function checkNoteTree(root: string) {
  const { notes, errors } = walkAgentNoteTree(resolve(root, '.agents/notes'))
  return checkResult('note-classification', notes.map(note => `.agents/notes/${note.rel}`), errors)
}
