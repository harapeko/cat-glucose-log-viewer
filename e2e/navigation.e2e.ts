import { expect, test } from '@playwright/test'
import { openLink } from './support/navigation'
import { importCsv } from './support/records'

test('日付フォーム・リンク・戻る・進むで選んだ日を表示し、アドレスに日付を残さない', async ({ page }) => {
  await importCsv(page)
  await page.locator('nav a[href="/daily"]').click()
  await expect(page.getByText('2026年4月14日（火）')).toBeVisible()
  await page.getByLabel('日付を選ぶ').fill('2026-04-10')
  await page.getByRole('button', { name: '表示', exact: true }).click()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await expect(page).toHaveURL('/daily')
  expect(await page.evaluate('JSON.stringify(history.state)')).not.toContain('2026-04-10')
  await page.getByRole('link', { name: '前の日' }).click()
  await expect(page.getByText('2026年4月9日（木）')).toBeVisible()
  await expect(page).toHaveURL('/daily')

  await page.goBack()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await page.goBack()
  await expect(page.getByText('2026年4月14日（火）')).toBeVisible()
  await page.goForward()
  await expect(page.getByText('2026年4月10日（金）')).toBeVisible()
  await expect(page).toHaveURL('/daily')
  await expect(page.getByText('テスト ユーザーさんの記録')).toBeVisible()
})

test('ケアガイドの出典リンクは、記録を保ったまま同じページの出典へ移動する', async ({ page }) => {
  await importCsv(page)
  await openLink(page, '/care/daily/insulin/before')
  await page.locator('a[href="#cite-1"]').first().click()
  await expect(page).toHaveURL('/care/daily/insulin/before#cite-1')
  await expect(page.locator('#cite-1')).toBeInViewport()
  await expect(page.locator('#cite-1')).toBeFocused()
  await page.locator('nav a[href="/"]').click()
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
})

test('投与と食事の記録から、記録を保ったままリブレのアプリでの入力例へ移動する', async ({ page }) => {
  await importCsv(page)
  await page.locator('nav a[href="/doses"]').click()
  await page.getByRole('link', { name: '食事・インスリンの入力例' }).click()
  await expect(page).toHaveURL('/import#examples')
  const heading = page.getByRole('heading', { name: '食事・インスリンの入力例' })
  await expect(heading).toBeInViewport()
  await expect(heading).toBeFocused()
  await page.locator('nav a[href="/"]').click()
  await expect(page.getByRole('heading', { name: 'ダッシュボード' })).toBeVisible()
})

test('前の日を別タブで開いても、日付と記録は元のタブだけに残る', async ({ page, context }) => {
  await importCsv(page)
  await page.locator('nav a[href="/daily"]').click()
  const link = page.getByRole('link', { name: '前の日' })
  await expect(link).toHaveAttribute('href', '/daily')
  const navigation = context.waitForEvent('request', (r) => r.isNavigationRequest())
  const tab = context.waitForEvent('page')
  await link.click({ modifiers: ['ControlOrMeta'] })
  const other = await tab
  await expect(other.getByText('まだ記録がありません')).toBeVisible()
  expect((await navigation).url()).toBe(new URL('/daily', page.url()).href)
  // 記録のないタブは日内グラフからトップへ戻る。
  await expect(other).toHaveURL('/')
  await expect(page.getByText('2026年4月14日（火）')).toBeVisible()
})

test('スマホ幅でダッシュボードの開始日を日内グラフへ引き継ぎ、日付を送信しない', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await importCsv(page)
  const requests: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  await page.getByLabel('いつから').fill('2026-04-08')
  await page.getByRole('button', { name: '表示', exact: true }).click()
  // 合成 CSV の最終日は4月14日。8日から両端を含め7日、各日1枚。
  const period = '2026年4月8日〜4月14日（7日間）'
  await expect(page.getByText(period, { exact: false }).first()).toBeVisible()
  await page.locator('main a[href="/daily?view=period"]').click()
  await expect(page).toHaveURL('/daily')
  await expect(page.getByText(period, { exact: false }).first()).toBeVisible()
  await expect(page.locator('main svg[role="img"]:visible')).toHaveCount(7)
  expect(requests).toEqual([])
})

test('キーボードで移動すると日付付きの見出しから操作を続けられる', async ({ page }) => {
  await importCsv(page)
  // ナビが折り返して画面の高さを超えるときも見出しが見える。
  await page.setViewportSize({ width: 320, height: 200 })
  await page.locator('nav a[href="/daily"]').press('Enter')
  const heading = page.getByRole('heading', { name: '日内グラフ', exact: true })
  await expect(heading).toBeFocused()
  await expect(heading).toBeInViewport()
  await expect(heading).toHaveAccessibleDescription('2026年4月14日（火）')
  await page.keyboard.press('Tab')
  const views = page.getByRole('group', { name: '見る範囲' })
  const day = views.getByRole('link', { name: '1日' })
  await expect(day).toBeFocused()
  await expect(day).toHaveAttribute('aria-current', 'true')
  await page.getByRole('link', { name: '前の日' }).press('Enter')
  await expect(heading).toHaveAccessibleDescription('2026年4月13日（月）')
  await expect(heading).toBeFocused()
})

test('スマホ幅の表は矢印キーで横に動かせて、幅が足りるときは Tab 順に入らない', async ({ page }) => {
  await importCsv(page)
  for (const path of ['/weekly', '/monthly', '/doses', '/daily?view=period&days=7']) {
    await page.setViewportSize({ width: 390, height: 844 })
    await openLink(page, path)
    const tables = page.locator('main [data-scroll-table]')
    const count = path.startsWith('/daily') ? 7 : 1
    await expect(tables.locator('table')).toHaveCount(count)
    await expect(page.locator('main [data-scroll-table][tabindex="0"]')).toHaveCount(count)
    expect(await page.evaluate('document.documentElement.scrollWidth')).toBe(390)
    if (path.startsWith('/daily')) {
      await expect(tables.first()).toHaveAccessibleName('2026年4月8日（水） 1時間ごとの最高と最低')
      await expect(tables.last()).toHaveAccessibleName('2026年4月14日（火） 1時間ごとの最高と最低')
    }
    const first = tables.first()
    if (path === '/monthly') {
      await page.getByRole('link', { name: '次の月' }).press('Tab')
      await expect(first).toBeFocused()
    } else {
      await first.focus()
    }
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => first.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    await page.setViewportSize({ width: 1280, height: 844 })
    await expect(page.locator('main [data-scroll-table][tabindex]')).toHaveCount(0)
    if (path === '/monthly') {
      await page.getByRole('link', { name: '次の月' }).press('Tab')
      await expect(page.locator('footer a')).toBeFocused()
    }
  }
})
