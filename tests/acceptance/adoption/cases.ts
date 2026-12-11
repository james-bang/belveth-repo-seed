const variants = [
  { name: 'public', modules: [] },
  { name: 'i18n', modules: ['i18n'] },
  { name: 'notes-mono', modules: ['notes'] },
  { name: 'notes', modules: ['notes', 'i18n'] },
  { name: 'full', modules: 'all' },
  { name: 'notes-empty', modules: ['notes', 'i18n'] },
] as const

export const adoptionCases = variants.flatMap(variant =>
  (['new', 'existing'] as const).map(adoptionPath => ({
    ...variant, adoptionPath, id: `${adoptionPath}-${variant.name}`,
  })))
export type AdoptionCase = (typeof adoptionCases)[number]
export const adoptionCaseIds = adoptionCases.map(entry => entry.id)
export const notesLanes = ['maintained', 'exit', 'history'] as const
export type NotesLane = (typeof notesLanes)[number]
