import { expect, type Page, test } from '@playwright/test'
import { openLink } from './support/navigation'
import { importCsv } from './support/records'

// 各ページを A4 で印刷できるかを、1つのテストでまとめて見る（ダッシュボードは印刷に使わない）

const pdfPageCount = async (page: Page) => {
  const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })
  return (
    Buffer.from(pdf)
      .toString('latin1')
      .match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0
  )
}

/** A4 の印刷の幅（px） */
const A4_PRINT_WIDTH = 718

/** 枚数を決めているページ（記録は 04-01〜04-14 の14日分） */
const EXPECTED_PAGES: Record<string, number> = {
  // 1日の日内グラフは1枚
  '/daily': 1,
  // 1日のカードを半ページ以下にし、1枚に2日ずつ置く
  '/daily?view=period&days=7': 4,
  // 14日が週をまたいでも1枚
  '/weekly?days=14': 1,
  '/monthly': 1,
  '/time-in-range': 1,
  '/about': 1,
}

test('各ページを A4 で印刷すると決めた枚数に収まり、ナビは印刷しない', async ({ page }) => {
  test.setTimeout(60_000)
  await importCsv(page)

  const counts: Record<string, number> = {}
  for (const path of Object.keys(EXPECTED_PAGES)) {
    await openLink(page, path)
    counts[path] = await pdfPageCount(page)
  }
  expect(counts).toEqual(EXPECTED_PAGES)

  // 日内パターンは、期間全体のグラフと数値を1枚目に収め、週ごとのグラフは2枚目から
  await openLink(page, '/pattern?days=14')
  // 3週分の図と注記が2枚目に収まり、週の見出しだけの紙を作らない。
  await expect(page.locator('[data-weekly-patterns] svg[role="img"]:visible')).toHaveCount(3)
  expect(await pdfPageCount(page)).toBe(2)
  await page.locator('[data-weekly-patterns]').evaluate((el) => el.remove())
  expect(await pdfPageCount(page)).toBe(1)

  // 履歴は1日1枚まで
  await openLink(page, '/history?days=7')
  expect(await pdfPageCount(page)).toBeLessThanOrEqual(7)

  // 投与と食事の記録は、印刷の幅で表の列が切れない
  await openLink(page, '/doses?days=14')
  // 14日分は2枚。カード全体を次の紙まで送ると、最初の紙が見出しだけになる。
  await expect(page.locator('main tbody tr')).toHaveCount(14)
  expect(await pdfPageCount(page)).toBe(2)
  const period = page.getByRole('group', { name: '期間', exact: true })
  await expect(period).toBeVisible()
  await page.emulateMedia({ media: 'print' })
  await page.setViewportSize({ width: A4_PRINT_WIDTH, height: 1000 })
  const overflow = await page.locator('main table').evaluate((t) => t.scrollWidth - (t.parentElement?.clientWidth ?? 0))
  expect(overflow).toBeLessThanOrEqual(0)

  // 印刷ではナビと操作のタブを隠し、見出しと生成者の名前といちばん下の文は出す
  await expect(page.getByRole('navigation', { name: 'ページ' })).toBeHidden()
  await expect(period).toBeHidden()
  await expect(page.locator('main h1')).toBeVisible()
  await expect(page.getByText('テスト ユーザーさんの記録')).toBeVisible()
  await expect(page.getByText('作者が自分の猫の記録を見返すために作ったものを公開しています。')).toBeVisible()
})
