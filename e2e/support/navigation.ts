import { expect, type Page } from '@playwright/test'

/** 今の画面にないリンクも、再読み込みせず同じタブの記録で開く（巡回と印刷用）。 */
export const openLink = async (page: Page, path: string) => {
  const before = await page.locator('body').elementHandle()
  await page.evaluate(`{
    const link = document.createElement('a')
    link.href = ${JSON.stringify(path)}
    document.body.append(link)
    link.click()
    link.remove()
  }`)
  // クエリだけ変わる場合はアドレスが同じなので、描画した body の交代を待つ
  await before.waitForElementState('hidden')
  await before.dispose()
  await expect(page.locator('body'), path).toHaveAttribute('data-status', '200')
  await expect(page, path).toHaveURL(new URL(path, page.url()).pathname)
}

export const openImport = async (page: Page) => {
  await page.getByRole('navigation', { name: 'ページ' }).getByRole('link', { name: 'CSV を読み込む' }).click()
  // ファイルを選ぶ欄はトップにもあるので、この画面にだけある見出しを待つ
  await expect(page.getByRole('heading', { name: 'CSV を読み込む', level: 1 })).toBeVisible()
}
