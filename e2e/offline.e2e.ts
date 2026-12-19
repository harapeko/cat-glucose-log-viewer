import { expect, test } from '@playwright/test'
import { auto, csv } from '../src/testing/libreCsv'
import { openImport } from './support/navigation'
import { chooseCsv, importCsv } from './support/records'

test('一度開けば、オフラインでも別タブや再読み込み後に CSV を選び直せる', async ({ page, context }) => {
  const text = csv(auto('2026-04-10 07:00', '182'))
  await importCsv(page, text)
  await context.setOffline(true)
  const another = await context.newPage()
  await another.goto('/')
  await expect(another.getByText('まだ記録がありません')).toBeVisible()
  await openImport(another)
  await chooseCsv(another, text)
  await expect(another.getByText('14日間のうち記録がある日: 1日（1件）')).toBeVisible()

  await page.reload()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await openImport(page)
  await chooseCsv(page, text)
  await expect(page.getByText('14日間のうち記録がある日: 1日（1件）')).toBeVisible()
})
