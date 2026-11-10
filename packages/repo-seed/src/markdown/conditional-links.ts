/** Exact optional references used only after the project adopts the named capability. */
export const conditionalSkillLinks: Record<string, { entry: string; module: string; targets: string[] }> = {
  '.agents/skills/dsh-archive-agent-notes/SKILL.md': {
    entry: '.agents/notes/README.md',
    module: 'notes',
    targets: ['.agents/notes/README.md', '.agents/notes/archived/AGENTS.md', 'scripts/notes/README.md'],
  },
  '.agents/skills/dsh-translate-docs/SKILL.md': {
    entry: 'docs/i18n/README.md',
    module: 'i18n',
    targets: ['docs/i18n/README.md', 'docs/i18n/translation-rules.md', 'docs/i18n/terminology.md', 'docs/i18n/translation-prompt.md', 'docs/i18n/style-samples.md', '.agents/config/i18n/translation-pairing.manifest.json'],
  },
}
