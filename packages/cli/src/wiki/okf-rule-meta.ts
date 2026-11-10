export const OKF_RULE_IDS = [
  'no-wiki-links',
  'log-shape',
  'index-shape',
  'reserved-casing',
  'frontmatter-required',
  'frontmatter-recommended',
  'frontmatter-provenance',
  'frontmatter-computation',
  'frontmatter-reserved-index',
  'frontmatter-root-index',
  'project-no-mdx',
] as const;

export type OkfRuleId = (typeof OKF_RULE_IDS)[number];

export type OkfRuleToggles = Partial<Record<OkfRuleId, boolean>> | undefined;

export function isOkfRuleEnabled(rules: OkfRuleToggles, id: OkfRuleId): boolean {
  return rules?.[id] !== false;
}
