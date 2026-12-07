import { defineConfig, devices } from '@playwright/test';

// Tests run against the production build (astro preview serves dist/),
// at the 390px phone width the brief names.
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    ...devices['iPhone 13'],
    browserName: 'chromium',
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    // --ignore-lock keeps the server in the foreground: Astro 7 otherwise detects
    // an AI agent and backgrounds itself, which Playwright reads as an early exit.
    command: 'npm run build && npx astro preview --port 4321 --ignore-lock',
    url: 'http://localhost:4321',
    // Never reuse: a leftover server on :4321 serves a stale dist/ and tests lie.
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
