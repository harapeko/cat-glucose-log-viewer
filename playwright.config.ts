import { defineConfig, devices } from '@playwright/test'

// 本物のブラウザ（Chromium）で、Service Worker を通したサイトを確かめる。開発サーバー（3100）とは別のポートで動かす
const port = Number(process.env.E2E_PORT ?? 3200)

// 通常の検査には Chromium だけを使う。互換性検査では WebKit とスマホ相当の設定を追加する。
const compatibility = [
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  { name: 'iphone', use: { ...devices['iPhone 13'] } },
  { name: 'android', use: { ...devices['Pixel 7'] } },
]

export default defineConfig({
  testDir: 'e2e',
  // bun test は *.spec.ts も拾うので、E2E は *.e2e.ts にする
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0, // 不安定なテストは再実行で隠さず、原因を直す
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'reports/e2e' }]],
  outputDir: 'reports/e2e-results',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ...(process.env.E2E_COMPAT === '1' ? compatibility : []),
  ],
  webServer: {
    command: 'bun scripts/dev.ts',
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(port) },
  },
})
