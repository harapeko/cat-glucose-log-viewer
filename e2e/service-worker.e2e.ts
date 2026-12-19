import { expect, test } from '@playwright/test'
import { auto, csv, memo, scan } from '../src/testing/libreCsv'
import { openImport } from './support/navigation'
import { chooseCsv, importCsv } from './support/records'

// 作り物の記録（4/10 の自動の記録が3件と、スキャン・メモ）
const TEXT = csv(
  auto('2026-04-10 07:00', '182'),
  auto('2026-04-10 07:15', '175'),
  scan('2026-04-10 08:00', '340'),
  memo('2026-04-10 08:00', '缶詰'),
  auto('2026-04-10 12:00', '95'),
)
const OTHER = csv(auto('2026-04-12 07:00', '150')).replace('生成者,テスト ユーザー', '生成者,別の ユーザー')

test('はじめて開くと、Service Worker を登録して開き直し、記録がないときの画面が出る', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await expect(page).toHaveTitle('ねこ血糖ログビューア（cat-glucose-log-viewer）')
  expect(await page.evaluate('navigator.serviceWorker.controller !== null')).toBe(true)
})

test('Service Worker を使えないときは、どの URL でもサイトの説明と、開けないことの文を出す', async ({ page }) => {
  // 検索エンジンや、Service Worker を止めているブラウザの代わり
  await page.addInitScript("navigator.serviceWorker.register = () => Promise.reject(new Error('unavailable'))")
  await page.goto('/care/daily/emergency/hypoglycemia')
  await expect(page.getByRole('heading', { name: 'ねこ血糖ログビューア' })).toBeVisible()
  await expect(page.getByText('糖尿病の猫の血糖値の記録を個人で見返すためのビューアです。')).toBeVisible()
  await expect(page.getByText('このブラウザでは開けません。')).toBeVisible()
  await expect(page.getByText('低血糖')).toHaveCount(0)
})

test('CSV の取り込みと日内グラフの表示はタブ内で完結し、再読み込みで記録がなくなる', async ({ page }) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text())
  })

  await page.goto('/')
  await page.getByRole('main').getByRole('link', { name: 'CSV を読み込む' }).click()
  await expect(
    page.getByText(
      '再読み込みしたりタブを閉じたりすると、表示は消えます。続けて見るには、もう一度 CSV を選んでください。',
    ),
  ).toBeVisible()
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await chooseCsv(page, TEXT)
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
  await expect(page.getByText('14日間のうち記録がある日: 1日（3件）')).toBeVisible()
  await page.locator('nav a[href="/daily"]').click()
  await expect(page.getByRole('heading', { name: '日内グラフ' })).toBeVisible()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await expect(page.getByText('15分ごとの記録 3件')).toBeVisible()
  await expect(page.getByRole('img', { name: '日内グラフ' })).toBeVisible()
  expect(violations).toEqual([])
  expect(requests).toEqual([])

  await page.reload()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await expect(page).toHaveURL('/')
  await expect(page.getByText('テスト ユーザーさんの記録')).toHaveCount(0)
})

test('別のタブは空で始まり、読み込み・削除をしても元のタブには影響しない', async ({ page, context }) => {
  await importCsv(page, TEXT)
  const another = await context.newPage()
  await another.goto('/')
  await expect(another.getByText('まだ記録がありません')).toBeVisible()
  await openImport(another)
  await chooseCsv(another, OTHER)
  await expect(another.getByText('2026年3月30日〜4月12日（14日間）')).toBeVisible()

  // 読み込み後と削除後、それぞれ元のタブで画面を描き直して確かめる
  await page.locator('nav a[href="/daily"]').click()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await openImport(another)
  await another.getByRole('button', { name: '全部消す' }).click()
  await expect(another.getByText('まだ記録がありません')).toBeVisible()
  await page.locator('nav a[href="/"]').click()
  await expect(page.getByText('14日間のうち記録がある日: 1日（3件）')).toBeVisible()
})

test('読めない CSV なら理由を出し、記録は残さない', async ({ page }) => {
  await page.goto('/import')
  await chooseCsv(page, csv(auto('2026-04-10 7:00', '182')))
  await expect(page.getByRole('alert')).toContainText('3行目: 日時「2026-04-10 7:00」を読めません。')
  await expect(page.locator('body')).toHaveAttribute('data-status', '400')
  await page.locator('nav a[href="/"]').click()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
})

test('生成者の違う CSV は確かめてから置き換え、「全部消す」で記録をなくす', async ({ page }) => {
  await importCsv(page, TEXT)
  await openImport(page)
  await chooseCsv(page, OTHER)
  await expect(page.getByText('生成者が前と違います（前: テスト ユーザーさん／今: 別の ユーザーさん）。')).toBeVisible()
  await page.getByRole('button', { name: 'やめる' }).click()
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  await page.locator('nav a[href="/"]').click()
  await expect(page.getByText('2026年3月28日〜4月10日（14日間）')).toBeVisible()

  await openImport(page)
  await chooseCsv(page, OTHER)
  await page.getByRole('button', { name: '置き換える' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByText('2026年3月30日〜4月12日（14日間）')).toBeVisible()

  await openImport(page)
  await page.getByRole('button', { name: '全部消す' }).click()
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  await page.goBack()
  await expect(page.getByLabel('CSV ファイル')).toBeVisible()
  await expect(page.getByText('別の ユーザーさんの記録')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '全部消す' })).toHaveCount(0)
})

test('登録後は外枠も画面も、存在しないページに 404 を返す', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  const guide = await page.goto('/care/daily/insulin/before')
  expect(guide?.status()).toBe(200)
  await expect(page.locator('body')).toHaveAttribute('data-status', '200')
  for (const path of ['/daily/no-such-page', '/care/no-such-page']) {
    const missing = await page.goto(path)
    expect(missing?.status()).toBe(404)
    await expect(page.getByText('このページはありません。')).toBeVisible()
    await expect(page.locator('body')).toHaveAttribute('data-status', '404')
  }
})
