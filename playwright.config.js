const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  forbidOnly: Boolean(process.env.CI),
  // The tests share a seeded application and make changes through the normal UI.
  workers: 1,
  use: { trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
