import { defineConfig, devices } from '@playwright/test';

// Tests run against the Vite dev server so they can also import pure modules (src/lib/*) for edge cases.
const PORT = 5199;
const baseURL = `http://127.0.0.1:${PORT}/`;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 0,
  forbidOnly: true,
  reporter: [['line']],
  outputDir: '.qa/test-results',
  use: { baseURL, locale: 'lt-LT', timezoneId: 'Europe/Vilnius', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: `npx vite --port ${PORT} --strictPort --host 127.0.0.1`, url: baseURL, reuseExistingServer: true, timeout: 60_000 },
});
