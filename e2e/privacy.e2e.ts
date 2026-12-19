import { expect, type Page, test } from '@playwright/test'
import { auto, csv, memo, OWNER } from '../src/testing/libreCsv'
import { openImport, openLink } from './support/navigation'
import { chooseCsv } from './support/records'

// 画面と印刷だけに出してよい合成データ。検査結果には漏れた中身を書かない。
const FIRST = 'sample-owner-A'
const SECOND = 'sample-owner-B'
const NOTE = 'sample-memo-A'
const BAD = 'sample-invalid-cell'
const DATE = '2026-05-16'
const original = csv(auto(`${DATE} 07:00`, '182'), memo(`${DATE} 07:10`, NOTE)).replace(OWNER, FIRST)
const replacement = csv(auto('2026-05-17 08:00', '190')).replace(OWNER, SECOND)
const containsRecord = (text: string) =>
  [FIRST, SECOND, NOTE, BAD, DATE, '2026-05-17', 'sample-pending.csv'].some((s) => text.includes(s))

const checkMetadata = async (page: Page) => {
  const metadata = await page.evaluate<string>(`JSON.stringify([
    location.href, history.state, document.title, window.name,
    ...Array.from(document.links, link => link.href)
  ])`)
  expect(containsRecord(metadata)).toBe(false)
}

const checkStorage = async (page: Page) => {
  expect(await page.context().cookies()).toHaveLength(0)
  const sizes = await page.evaluate(`Promise.all([
    localStorage.length, sessionStorage.length,
    indexedDB.databases().then(rows => rows.length), caches.keys().then(keys => keys.length)
  ])`)
  expect(sizes).toEqual([0, 0, 0, 0])
}

test('失敗・確認・取消・印刷・置換・消去で記録を送信せず、履歴・ログ・保存先に残さない', async ({ page, context }) => {
  await page.goto('/import')
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  // タブと Service Worker の両方を監視。初回の登録と外枠の読み込みは終了済み。
  let requests = 0
  let logged = false
  context.on('request', () => requests++)
  context.on('console', (message) => {
    if (containsRecord(message.text())) logged = true
  })
  await chooseCsv(page, original)
  await expect(page.getByText(`${FIRST}さんの記録`)).toBeVisible()
  await checkStorage(page)
  await openLink(page, '/history')
  await expect(page.getByText(NOTE, { exact: false }).first()).toBeVisible()
  await checkMetadata(page)
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText(`${FIRST}さんの記録`)).toBeVisible()
  await page.pdf({ format: 'A4' })
  await page.emulateMedia({ media: 'screen' })
  await openImport(page)
  await chooseCsv(page, csv(auto(BAD, '180')))
  await expect(page.getByRole('alert')).toContainText(BAD)
  await page.getByLabel('CSV ファイル').setInputFiles({
    name: 'sample-pending.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(replacement),
  })
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText(BAD, { exact: false })).toBeHidden()
  await expect(page.locator('input[type="file"]')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await checkMetadata(page)
  await page.getByRole('button', { name: '読み込む' }).click()
  await expect(page.getByText(SECOND, { exact: false })).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(page.getByText(SECOND, { exact: false })).toBeHidden()
  await expect(page.locator('form[action="/import/confirm"] button')).toBeHidden()
  await expect(page.locator('form[action="/import/cancel"] button')).toBeHidden()
  await expect(page.getByText(`${FIRST}さんの記録`)).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await checkMetadata(page)
  await checkStorage(page)
  await page.getByRole('button', { name: 'やめる' }).click()
  await expect(page.getByLabel('CSV ファイル')).toHaveValue('')
  await expect(page.locator('body')).not.toContainText(SECOND)
  await chooseCsv(page, replacement)
  await page.getByRole('button', { name: '置き換える' }).click()
  await expect(page.getByText(`${SECOND}さんの記録`)).toBeVisible()
  await checkStorage(page)
  await checkMetadata(page)
  await page.goBack()
  await expect(page.getByLabel('CSV ファイル')).toHaveValue('')
  await expect(page.locator('body')).not.toContainText(FIRST)
  await page.getByRole('button', { name: '全部消す' }).click()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await page.goBack()
  await expect(page.getByLabel('CSV ファイル')).toHaveValue('')
  await page.goForward()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await checkMetadata(page)
  await checkStorage(page)
  expect(containsRecord(await page.locator('body').innerText())).toBe(false)
  expect(logged).toBe(false)
  expect(requests).toBe(0)
})
