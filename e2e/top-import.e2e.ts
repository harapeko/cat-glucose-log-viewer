import { expect, test } from '@playwright/test'
import { auto, csv } from '../src/testing/libreCsv'
import { chooseCsv } from './support/records'

test('トップで CSV を選ぶと、ボタンを押さなくても読み込む。読めないときは理由を出し、選び直せる', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()

  await chooseCsv(page, 'これは CSV ではない')
  await expect(page.getByRole('alert')).toContainText('この CSV を読み込めませんでした')

  await chooseCsv(page, csv(auto('2026-04-10 07:00', '182')))
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
  await expect(page.getByLabel('CSV ファイル')).toHaveCount(0)
})
