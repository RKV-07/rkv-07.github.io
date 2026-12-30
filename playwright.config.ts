import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 4,
  timeout: 20_000,
  use: { baseURL: 'http://localhost:4327/' },
  webServer: { command: 'npx astro preview --port 4327 --ignore-lock', url: 'http://localhost:4327/', env: { ASTRO_PREVIEW_BACKGROUND: '0' }, reuseExistingServer: false },
});
