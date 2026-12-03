// End-to-end tests. scripts/verify.ps1 runs them against the build in
// <target>\dist (PORTFOLIO_DIST), served by scripts/serve-dist.mjs on a free port that
// tests/e2e/global-setup.ts starts. The browser is Playwright's Chromium in
// PLAYWRIGHT_BROWSERS_PATH (scripts/install-browser.ps1), run in its new headless mode.
import path from 'node:path';
import { defineConfig } from '@playwright/test';

const logDir = process.env.PORTFOLIO_LOG_DIR;
const artifacts = logDir
  ? path.join(logDir, 'gate6-artifacts')
  : path.join(process.env.PORTFOLIO_TARGET ?? '.', 'playwright-artifacts');

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.ts',
  outputDir: artifacts,
  globalSetup: './tests/e2e/global-setup.ts',
  fullyParallel: true,
  forbidOnly: true,
  retries: 0,
  workers: 2,
  timeout: 30_000,
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(logDir ?? artifacts, 'gate6-playwright.json') }],
  ],
  use: {
    channel: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1280, height: 800 },
  },
  projects: [
    { name: 'light', use: { colorScheme: 'light' } },
    { name: 'dark', use: { colorScheme: 'dark' } },
  ],
});
