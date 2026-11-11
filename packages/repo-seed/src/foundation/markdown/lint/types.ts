type MarkdownlintRuleParams = Record<string, unknown>;

export const MARKDOWNLINT_RULE_SEVERITIES = ['error', 'warning'] as const;
export type MarkdownlintRuleSeverity = (typeof MARKDOWNLINT_RULE_SEVERITIES)[number];

export type MarkdownlintRuleWriteValue = boolean | MarkdownlintRuleParams;

export type MarkdownlintRuleSetting = MarkdownlintRuleWriteValue | MarkdownlintRuleSeverity;
