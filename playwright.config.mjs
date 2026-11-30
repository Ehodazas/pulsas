import { defineConfig, devices } from '@playwright/test';

// Tests run against the Vite dev server (so they can also import pure modules from src/lib) unless
// BASE_URL points at a production build, e.g. the GitHub Pages-like server in scripts/serve-pages.mjs.
const PORT = 5199;
const baseURL = process.env.BASE_URL || `http://127.0.0.1:${PORT}/`;
const phone = devices['Pixel 7'];

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  forbidOnly: true,
  reporter: [['line']],
  outputDir: '.qa/test-results',
  use: { baseURL, locale: 'lt-LT', timezoneId: 'Europe/Vilnius', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'phone-360', use: { ...phone, viewport: { width: 360, height: 640 } } },
    { name: 'phone-390', use: { ...phone, viewport: { width: 390, height: 844 } } },
    { name: 'tablet-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npx vite --port ${PORT} --strictPort --host 127.0.0.1`, url: baseURL, reuseExistingServer: true, timeout: 60_000 },
});
