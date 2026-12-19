import { expect, test } from '@playwright/test'
import { openLink } from './support/navigation'
import { FORTNIGHT, importCsv } from './support/records'

test('長いページを下へ見ているときだけ「メニューへ戻る」が出て、期間を変えずにメニューへ戻る', async ({ page }) => {
  await importCsv(page, FORTNIGHT)
  await openLink(page, '/history?days=7')
  const button = page.getByRole('button', { name: 'メニューへ戻る' })
  const period = await page.locator('#page-subtitle').textContent()
  await expect(button).toBeHidden()

  // 少し下へ動かしただけでは出さない
  await page.evaluate('scrollTo(0, innerHeight / 2)')
  await expect(page.locator('main h1')).not.toBeInViewport()
  await expect(button).toBeHidden()

  await page.evaluate('scrollTo(0, innerHeight * 3)')
  await expect(button).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await expect(button).toBeHidden()
  await page.emulateMedia({ media: 'screen' })

  await button.click()
  await expect(page.getByRole('navigation', { name: 'ページ' })).toBeFocused()
  expect(await page.evaluate('scrollY')).toBe(0)
  await expect(button).toBeHidden()
  await expect(page.locator('#page-subtitle')).toHaveText(period ?? '')
})
