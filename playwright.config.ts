import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  /* Task 1: parallel execution */
  fullyParallel: true,          // also parallelise tests inside the same file
  workers: 4,                   // 4 worker processes (override with --workers=1 for the sequential baseline)

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list']],

  /* Task 2: visual assertions */
  expect: {
    toHaveScreenshot: {
      maxDiffPixels: 100,       // small tolerance for anti-aliasing noise
      animations: 'disabled',
    },
  },

  use: {
    baseURL: 'http://localhost:3000',
    viewport: { width: 1280, height: 720 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  /* Starts the demo app (TaskFlow) for the run */
  webServer: {
    command: 'node app/server.js',
    url: 'http://localhost:3000/health',
    reuseExistingServer: false,
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } } }],
});
