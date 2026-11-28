import { defineConfig } from '@playwright/test';
const baseURL = process.env.HOME_DESIGNER_TEST_URL || 'http://127.0.0.1:4188';
export default defineConfig({
  testDir: './tests/browser',
  testMatch: [
    'editor.spec.ts',
    'opening-catalog-localization.spec.ts',
    'context-furniture-actions.spec.ts',
    '3d-furniture-localization.spec.ts',
  ],
  grep: /import, numeric edit|Portuguese opening catalog|furniture context actions|Portuguese 3D furniture/,
  workers: 1,
  timeout: 90000,
  globalTimeout: 300000,
  reporter: [['list'], ['json', { outputFile: '.runtime/core-browser-results.json' }]],
  use: {
    baseURL,
    viewport: { width: 1440, height: 1000 },
    channel: process.env.CI ? undefined : 'chrome',
    storageState: {
      cookies: [],
      origins: [
        {
          origin: new URL(baseURL).origin,
          localStorage: [
            { name: 'o3d_locale', value: 'en' },
            { name: 'hasSeenWelcome', value: 'true' },
          ],
        },
      ],
    },
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
