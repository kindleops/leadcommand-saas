import { defineConfig, devices } from '@playwright/test';
// Runs against `wrangler dev` (static build + worker API + local D1). Start it with `npm run preview`.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: process.env.BASE_URL ?? 'http://127.0.0.1:8787', trace: 'off' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /responsive\.spec\.ts/ },
  ],
});
