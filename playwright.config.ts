import { defineConfig } from '@playwright/test';

const runId = process.env.UILO_TEST_RUN_ID ?? 'manual';

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: `tests/artifacts/${runId}/e2e`,
  timeout: 60_000,
  retries: 0,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4175',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  },
  webServer: {
    command:
      'pnpm exec vite build --config tests/e2e/vite.config.ts && pnpm exec vite preview --config tests/e2e/vite.config.ts',
    url: 'http://127.0.0.1:4175',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  reporter: [
    ['list'],
    ['@uilo/test-utils/reporter', { outputDir: `tests/artifacts/${runId}/report`, runId }],
  ],
});
