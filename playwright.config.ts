import { defineConfig, devices } from '@playwright/test';

// Ports differ from `npm run dev`, so the tests never reuse a developer's server.
const API_PORT = '4100';
const WEB_PORT = '4173';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npx tsx server/index.ts',
      port: Number(API_PORT),
      env: { API_PORT, MOCK_LATENCY_MS: '100', SEED_DATE: '2026-12-01' },
      reuseExistingServer: false,
    },
    {
      // Runs against the production build.
      command: `npx vite build && npx vite preview --port ${WEB_PORT} --strictPort`,
      port: Number(WEB_PORT),
      env: { API_PORT },
      reuseExistingServer: false,
    },
  ],
});
