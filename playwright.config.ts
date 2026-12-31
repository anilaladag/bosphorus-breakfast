import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
if (existsSync('node_modules/playwright-core/.local-browsers'))
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const baseURL = process.env.BASE_URL || 'http://localhost:4173/'
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  timeout: 115000,
  expect: { timeout: 15000 },
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: {
      args: [
        '--enable-gpu',
        ...(process.platform === 'darwin'
          ? ['--use-angle=metal']
          : process.platform === 'win32'
            ? ['--use-angle=d3d11']
            : []),
      ],
    },
  },
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run preview -- --port 4173 --strictPort',
        url: baseURL,
        reuseExistingServer: true,
      },
})
