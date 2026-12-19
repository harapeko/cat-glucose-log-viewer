import { expect, type Page, test } from '@playwright/test'
import { openLink } from './support/navigation'
import { importCsv } from './support/records'

// サイトの中のリンクをすべてたどり、どのページも開けて、CSP に反するものがないことを確かめる。
// 前の日・次の月などのリンクは限りなく続くので、ページはパス（日内グラフは見方も）ごとに1回だけ開く

/** たどるページの数の上限（ケアガイドを含めても、これより少ない） */
const MAX_PAGES = 200

/** 同じページとみなす鍵。日付や期間のクエリは外し、日内グラフの「期間」だけ見分ける */
const pageKey = (url: URL) => `${url.pathname}${url.searchParams.get('view') === 'period' ? '?view=period' : ''}`

/** 今のページにある、サイトの中のまだ開いていないページへのリンク（seen に足す） */
const newLinks = async (page: Page, origin: string, seen: Set<string>): Promise<string[]> => {
  const hrefs = (await page.evaluate("[...document.querySelectorAll('a[href]')].map((a) => a.href)")) as string[]
  return hrefs.flatMap((href) => {
    const url = new URL(href)
    if (url.origin !== origin || seen.has(pageKey(url))) return []
    seen.add(pageKey(url))
    return [`${url.pathname}${url.search}`]
  })
}

test('サイトの中のリンクをすべてたどると、どのページも 200 で開け、CSP に反するものがない', async ({
  page,
  context,
}) => {
  test.setTimeout(120_000)
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(`${page.url()} ${message.text()}`)
  })
  await importCsv(page)
  let requests = 0
  context.on('request', () => requests++)

  await expect(page.locator('body')).toHaveAttribute('data-status', '200')
  const origin = new URL(page.url()).origin
  const seen = new Set<string>(['/'])
  const queue = await newLinks(page, origin, seen)
  while (queue.length > 0 && seen.size <= MAX_PAGES) {
    const path = queue.shift() ?? '/'
    await openLink(page, path)
    queue.push(...(await newLinks(page, origin, seen)))
  }

  expect(seen.has('/daily?view=period')).toBe(true)
  expect(violations).toEqual([])
  expect(requests).toBe(0)
  // ダッシュボード・各ページ・読み込む画面・このサイトについて・ケアガイドの全ページ
  expect(seen.size).toBeGreaterThan(40)
  expect(seen.size).toBeLessThanOrEqual(MAX_PAGES)
})
