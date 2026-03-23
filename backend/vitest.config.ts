import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',

    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],

    pool: 'forks',
    fileParallelism: false,

    testTimeout: 30_000,
    hookTimeout: 30_000,

    coverage: {
      provider: 'v8' as const,
      reporter: ['text', 'html', 'json-summary'],
      // Report coverage for all files, even those with 0 test imports
      // @ts-expect-error vitest v4 exposes `all` but typings vary by version
      all: true,
      include: ['**/*.ts'],
      exclude: ['node_modules', 'dist', 'prisma', 'server.ts', '**/*.test.ts', '**/openapi/**'],
      // Enterprise-grade thresholds
      thresholds: {
        statements: 70,
        branches: 60,
        functions: 70,
        lines: 70,
      },
    },
  },
});
