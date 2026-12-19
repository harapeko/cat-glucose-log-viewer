import { expect, test } from '@playwright/test'
import { auto, csv } from '../src/testing/libreCsv'

const choose = (text: string) => ({ name: 'glucose.csv', mimeType: 'text/csv', buffer: Buffer.from(text) })

test('トップで CSV を選んで読み込める。読めないときは理由を出し、選び直せる', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  const submit = page.getByRole('button', { name: '読み込む' })

  await page.getByLabel('CSV ファイル').setInputFiles(choose('これは CSV ではない'))
  await submit.click()
  await expect(page.getByRole('alert')).toContainText('この CSV を読み込めませんでした')

  await page.getByLabel('CSV ファイル').setInputFiles(choose(csv(auto('2026-04-10 07:00', '182'))))
  await submit.click()
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
  await expect(page.getByRole('button', { name: '読み込む' })).toHaveCount(0)
})
