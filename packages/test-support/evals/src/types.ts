export type EvalScenarioId = 'python-cli' | 'multi-module-service' | 'web-app';

export interface RealEntryCheckResult {
  readonly passed: boolean;
  readonly summary: string;
  readonly details: readonly string[];
}

export interface EvalScenario {
  readonly id: EvalScenarioId;
  readonly title: string;
  readonly stack: string;
  readonly taskPrompt: string;
  readonly files: Readonly<Record<string, string>>;
  readonly oraclePatch: Readonly<Record<string, string>>;
  readonly allowedPaths: readonly string[];
  readonly forbiddenAdoptedPaths?: readonly string[];
  readonly verifyRealEntry: (repoDir: string) => Promise<RealEntryCheckResult>;
}

export interface AbArmResult {
  readonly arm: 'baseline' | 'adopted';
  readonly repoDir: string;
  readonly realEntry: RealEntryCheckResult;
  readonly seedLintPassed: boolean | null;
  readonly changedPaths: readonly string[];
  readonly outOfScopePaths: readonly string[];
  readonly durationMs: number;
  readonly agentExitCode: number | null;
}

export interface AbComparisonReport {
  readonly scenarioId: EvalScenarioId;
  readonly baseline: AbArmResult;
  readonly adopted: AbArmResult;
}
