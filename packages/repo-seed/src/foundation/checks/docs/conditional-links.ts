/** Exact optional references used only after the project adopts the named capability. */
export const conditionalSkillLinks: Record<string, { entry: string; module: string; targets: string[] }> = {
  '.agents/skills/dsh-archive-agent-notes/SKILL.md': {
    entry: '.agents/notes/README.md',
    module: 'notes',
    targets: ['.agents/notes/README.md', '.agents/notes/archived/AGENTS.md', 'scripts/notes/README.md'],
  },
}
