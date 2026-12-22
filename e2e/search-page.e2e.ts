import { expect, test } from '@playwright/test'

// 検索から開ける静的なページ（記事と CSV の手順）と、同じ URL の画面への切り替わり
const PATH = '/care/daily/glucose/curve'
const SIGNS = 'ぐったりする、ふらつく、震える、けいれんするなどの様子があれば、すぐに動物病院に連絡してください。'

test('Service Worker を使えないときは、記事の静的なページをそのまま読める', async ({ page }) => {
  // 検索エンジンや、Service Worker を止めているブラウザの代わり
  await page.addInitScript("navigator.serviceWorker.register = () => Promise.reject(new Error('unavailable'))")
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  // 最初のページのリンクから記事へ進める
  await page.goto('/')
  await page.getByRole('link', { name: '血糖曲線の見方' }).click()
  await expect(page).toHaveURL(PATH)
  await expect(page).toHaveTitle('血糖曲線の見方 | 猫の糖尿病のケアガイド | ねこ血糖ログビューア')
  await expect(page.getByRole('heading', { name: '血糖曲線の見方', level: 1 })).toBeVisible()
  await expect(page.getByText(SIGNS)).toBeVisible()
  await expect(page.getByText('このブラウザでは開けません。')).toHaveCount(0)
  // 関連ページのリンクから、ほかの記事へも進める。緊急時の記事には、すぐに連絡する文が出る
  await page.getByRole('link', { name: '測定誤差と注意点' }).click()
  await page.getByRole('link', { name: '低血糖のときの対応' }).click()
  await expect(page.getByRole('heading', { name: '低血糖のときの対応', level: 1 })).toBeVisible()
  await expect(page.getByText('読み終えるのを待たずに、動物病院に連絡してください。')).toBeVisible()
  expect(errors).toEqual([])
})

test('はじめて記事を開くと、同じ URL のまま、メニューのある画面に切り替わる', async ({ page }) => {
  await page.goto(`${PATH}#cite-3`)
  await expect(page.locator('body')).toHaveAttribute('data-status', '200')
  await expect(page).toHaveURL(`${PATH}#cite-3`)
  await expect(page.getByRole('group', { name: 'ケア' }).getByRole('link', { name: 'ケアガイド' })).toBeVisible()
  await expect(page.getByRole('note')).toContainText(SIGNS)
  await page.getByRole('link', { name: '日内グラフを開く' }).click()
  // 記録がないので、日内グラフの代わりに CSV を選ぶ画面が出る
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
})

test('CSV の手順は、Service Worker を使えなくても読め、使えると図のある画面に切り替わって CSV を選ぶ画面へ進める', async ({
  browser,
}) => {
  const TITLE = 'LibreView から CSV をダウンロードする手順'
  const URL = '/import/download'
  const crawler = await browser.newPage()
  await crawler.addInitScript("navigator.serviceWorker.register = () => Promise.reject(new Error('unavailable'))")
  await crawler.goto('/')
  await crawler.getByRole('link', { name: TITLE }).click()
  await expect(crawler).toHaveURL(URL)
  await expect(crawler.getByRole('heading', { name: TITLE, level: 1 })).toBeVisible()
  await expect(crawler.getByText('右上の「グルコースデータのダウンロード」を押します。')).toBeVisible()
  await crawler.close()

  const page = await browser.newPage()
  await page.goto(URL)
  await expect(page.locator('body')).toHaveAttribute('data-status', '200')
  await expect(page).toHaveURL(URL)
  await expect(page.getByRole('heading', { name: TITLE, level: 1 })).toBeVisible()
  await expect(page.locator('main svg[viewBox="0 0 240 140"]')).toHaveCount(3)
  await page.getByRole('main').getByRole('link', { name: 'CSV を読み込む' }).click()
  await expect(page.locator('input[type="file"]')).toBeVisible()
  await page.close()
})
