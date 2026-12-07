import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

// Locally we use the system Chrome; in CI there is none, so Playwright's own Chromium is used.
const chrome = process.env.CHROME_PATH ?? (existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)

export default defineConfig({
  testDir: 'e2e',
  timeout: process.env.CI ? 120000 : 60000,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  use: {
    baseURL: 'http://localhost:3100',
    launchOptions: { args: ['--no-sandbox'], ...(chrome ? { executablePath: chrome } : {}) },
  },
  webServer: { command: 'npx next start -p 3100', port: 3100, reuseExistingServer: true, timeout: 60000 },
})
