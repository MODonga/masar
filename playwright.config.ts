import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e', timeout: 60000, workers: 1,
  use: { baseURL: 'http://localhost:3100', launchOptions: { executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] } },
  webServer: { command: 'npx next start -p 3100', port: 3100, reuseExistingServer: true, timeout: 60000 },
})
