import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['src/**/*.spec.ts', 'test/maintenance/**/*.spec.ts'] } });
