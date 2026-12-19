import { expect, test } from '@playwright/test'

test('DEMO を押すと作り物の記録が出て、終わると消える。通信はしない', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))

  await page.getByRole('button', { name: 'DEMO' }).click()
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
  await expect(page.getByText('DEMO（作り物の記録）')).toBeVisible()
  await page.locator('nav a[href="/doses"]').click()
  await expect(page.getByRole('heading', { name: '投与と食事の記録' })).toBeVisible()
  await expect(page.getByText('DEMO を表示しています。')).toBeVisible()

  // 紙だけを見ても、作り物だと分かる
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText('DEMO（作り物の記録）')).toBeVisible()
  await page.emulateMedia({ media: 'screen' })

  await page.getByRole('button', { name: 'DEMO を終わる' }).click()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await expect(page.getByText('DEMO（作り物の記録）')).toHaveCount(0)
  expect(requests).toEqual([])
})
