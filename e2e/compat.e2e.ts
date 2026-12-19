import { expect, test } from '@playwright/test'
import { openLink } from './support/navigation'
import { FORTNIGHT } from './support/records'

// A4 縦から左右の余白各 10 mm を引いた印刷幅を CSS px に換算。
const A4_WIDTH = 718

test('日本語名の CSV を読み、日付を選び、表を印刷幅で表示できる', async ({ page, context, hasTouch }) => {
  await page.goto('/import')
  const file = page.getByLabel('CSV ファイル')
  await expect(file).toBeVisible()
  let requests = 0
  context.on('request', () => requests++)
  await file.setInputFiles({ name: 'テスト用 血糖.csv', mimeType: 'text/csv', buffer: Buffer.from(FORTNIGHT) })
  const submit = page.getByRole('button', { name: '読み込む' })
  if (hasTouch) await submit.tap()
  else await submit.click()
  const owner = page.getByText('テスト ユーザーさんの記録')
  await expect(owner).toBeVisible()
  await page.locator('nav a[href="/daily"]').click()
  await page.getByLabel('日付を選ぶ').fill('2026-04-10')
  await page.getByRole('button', { name: '表示', exact: true }).click()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await expect(page.getByText('15分ごとの記録 96件')).toBeVisible()
  await expect(page).toHaveURL('/daily')
  expect(await page.evaluate('document.documentElement.scrollWidth <= innerWidth')).toBe(true)

  await openLink(page, '/daily?view=period&days=7')
  await expect(page.locator('main svg[role="img"]')).toHaveCount(7)
  await expect(page.locator('body > header nav')).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await page.setViewportSize({ width: A4_WIDTH, height: 1047 })
  await expect(page.locator('body > header nav')).toBeHidden()
  await expect(owner).toBeVisible()
  for (const path of ['/daily', '/weekly?days=14', '/monthly', '/doses?days=14']) {
    if (path !== '/daily') await openLink(page, path)
    const tables = page.locator('main [data-scroll-table]')
    await expect(tables).toHaveCount(path === '/daily' ? 7 : 1)
    const fits = await tables.evaluateAll((items) =>
      items.every((el) => el.clientWidth > 0 && el.scrollWidth <= el.clientWidth),
    )
    expect(fits, path).toBe(true)
  }
  await expect(page.locator('main tbody tr').first()).toHaveCSS('break-inside', 'avoid')
  await openLink(page, '/pattern?days=14')
  const weekly = page.locator('[data-weekly-patterns]')
  await expect(weekly).toHaveCSS('break-before', 'page')
  await expect(weekly.locator('li').first()).toHaveCSS('break-inside', 'avoid')
  // 全期間の1枚と、4月1〜14日にかかる3週分。どれも同じ縮尺で印刷する。
  const graphs = page.locator('main svg[role="img"]')
  await expect(graphs).toHaveCount(4)
  const widths = await graphs.evaluateAll((items) => items.map((el) => el.getBoundingClientRect().width))
  expect(Math.min(...widths)).toBeGreaterThan(0)
  expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1)
  await page.emulateMedia({ media: 'screen' })
  expect(requests).toBe(0)
  await page.reload()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await expect(owner).toHaveCount(0)
})
