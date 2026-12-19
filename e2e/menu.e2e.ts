import { expect, test, type Page } from '@playwright/test'

/** メニューの項目の左上の位置 */
const at = async (page: Page, href: string) => {
  const box = await page.locator(`nav a[href="${href}"]`).boundingBox()
  if (!box) throw new Error(`${href} が見えません`)
  return { x: Math.round(box.x), y: Math.round(box.y) }
}

// 広い画面と、よくあるスマホの幅
for (const width of [1100, 390, 360]) {
  test(`メニューは記録を見るページとケアで行を分け、行の頭をそろえる（幅 ${width}）`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(page.getByText('まだ記録がありません')).toBeVisible()
    const daily = await at(page, '/')
    const review = await at(page, '/pattern')
    const lastReview = await at(page, '/time-in-range')
    const care = await at(page, '/care')
    expect([review.x, care.x]).toEqual([daily.x, daily.x])
    expect(review.y).toBeGreaterThan(daily.y)
    expect(care.y).toBeGreaterThan(lastReview.y)
    expect((await at(page, '/import')).y).toBe(care.y)
  })
}
