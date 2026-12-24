import { defineConfig } from '@playwright/test';

// One project per app version. The tests are identical in all three;
// only the page under test changes.
// SLOWMO is for recording the video; set SLOWMO=0 for a fast run.
const slowMo = Number(process.env.SLOWMO ?? 350);

const versions = ['1', '2', '3'];

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 20_000,
  expect: { timeout: 2_500 }, // short, so failures show up quickly on camera
  reporter: [['list'], ['html', { open: 'never' }]],
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: { slowMo },
    actionTimeout: 4_000, // fail fast on camera instead of waiting for the 20s test timeout
    screenshot: 'only-on-failure',
  },
  projects: versions.map((v) => ({
    name: `app-v${v}`,
    metadata: { version: v },
    use: { browserName: 'chromium' as const },
  })),
});
