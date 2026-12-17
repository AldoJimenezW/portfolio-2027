import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end checks against the production build, served by scripts/preview.mjs
 * with the same headers as vercel.json (never against `astro dev`).
 *
 * Locally, `npm run test:e2e` rebuilds first so it never tests a stale dist/.
 * In CI the job has just run `npm run build`, so it only starts the server.
 */
const PORT = 4329;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: isCI ? 'npm run preview' : 'npm run build && npm run preview',
    url: `http://localhost:${PORT}/`,
    env: { PORT: String(PORT), ASTRO_TELEMETRY_DISABLED: '1' },
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
