import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, test } from '@playwright/test'
import { importCsv } from './support/records'

const NOW = 'まだ記録がありません'
const BEFORE = '前の版の画面'

/** 開発サーバーの中身を配る置き場所。publish を呼ぶまでは、文言だけを変えた前の版の sw.js を返す */
const startSite = async (source: string) => {
  let published = false
  const server = createServer(async (request, response) => {
    const from = await fetch(new URL(request.url ?? '/', source))
    const text = await from.text()
    response.setHeader('Content-Type', from.headers.get('Content-Type') ?? 'text/plain')
    response.setHeader('Cache-Control', 'no-store')
    response.end(published ? text : text.replaceAll(NOW, BEFORE))
  })
  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve))
  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}/`,
    publish: () => {
      published = true
    },
    close: () => {
      server.closeAllConnections()
      server.close()
    },
  }
}

test('前の版のタブが残っていても、再読み込みで新しい版になる。開いているタブの記録は消えない', async ({
  browser,
  baseURL,
}) => {
  const site = await startSite(baseURL ?? '')
  const context = await browser.newContext({ baseURL: site.url })
  try {
    const opened = await context.newPage()
    await importCsv(opened)
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByText(BEFORE)).toBeVisible()

    site.publish()
    await expect(async () => {
      await page.reload()
      await expect(page.getByText(NOW)).toBeVisible({ timeout: 500 })
    }).toPass({ timeout: 10_000 })

    await expect(opened.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
    await opened.locator('nav a[href="/daily"]').click()
    await expect(opened.getByRole('heading', { name: '日内グラフ' })).toBeVisible()
    await expect(opened.getByText('テスト ユーザーさんの記録')).toBeVisible()
  } finally {
    await context.close()
    site.close()
  }
})
