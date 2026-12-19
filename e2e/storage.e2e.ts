import { expect, test } from '@playwright/test'
import { auto, csv } from '../src/testing/libreCsv'
import { openImport } from './support/navigation'
import { chooseCsv, importCsv } from './support/records'

const CURRENT = csv(auto('2026-04-10 07:00', '182'))
const OLDER = csv(auto('2026-04-01 07:00', '150'))

test('新しい記録も置き換え待ちの記録も保存せず、再読み込み後に確認を再開しない', async ({ page }) => {
  await importCsv(page, CURRENT)
  await openImport(page)
  await chooseCsv(page, OLDER)
  await expect(
    page.getByText('選んだ CSV には、今の記録より前の日までしか入っていません', { exact: false }),
  ).toBeVisible()
  expect(await page.evaluate('indexedDB.databases()')).toEqual([])
  expect(await page.evaluate('[localStorage.length, sessionStorage.length]')).toEqual([0, 0])
  expect(await page.evaluate('caches.keys()')).toEqual([])
  await page.reload()
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  await expect(page.getByRole('button', { name: '置き換える' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '全部消す' })).toHaveCount(0)
})

test('スマホ幅でも他の文書から戻ったときに以前の記録を表示しない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await importCsv(page, CURRENT)
  await expect(page.getByText('テスト ユーザーさんの記録')).toBeVisible()
  await page.goto('about:blank')
  await page.goBack()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await expect(page.getByText('テスト ユーザーさんの記録')).toHaveCount(0)
})
