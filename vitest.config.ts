import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/**/*.spec.ts', 'foundation/tests/**/*.spec.ts', 'modules/*/tests/**/*.spec.ts'] } });
