import { expect, test } from '@playwright/test'

test('ほかのサイトのページから送られたフォームは、Service Worker が受けない（403）', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  // 自分のサイトでないページ（about:blank）から、このサイトの読み込みの画面へフォームを送る
  const other = await context.newPage()
  await other.setContent(
    `<form method="post" action="${new URL('/import', page.url()).href}"><input name="csv" value="x"></form>`,
  )
  const response = other.waitForResponse((r) => r.url().endsWith('/import'))
  await other.evaluate("document.querySelector('form').submit()")
  expect((await response).status()).toBe(403)
})

test('読み込み画面からフォームを直接送っても、CSP が送信を止める', async ({ page }) => {
  await page.goto('/import')
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  // submit() はタブ内で処理する submit イベントを通らない
  const violated = await page.evaluate(`new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true })
    document.querySelector('form[action="/import"]').submit()
  })`)
  expect(violated).toBe('form-action')
})
