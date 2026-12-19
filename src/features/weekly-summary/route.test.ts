import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record, scan } from '../../testing/libreCsv'

// 作り物の記録。4/06（月）: 自動 100・300、スキャン 59、08:00 に食事とインスリン、20:00 にインスリン
// 4/08（水）: メモだけ。4/13（月）: 次の週、自動 150
const TEXT = csv(
  auto('2026-04-06 07:00', '100'),
  auto('2026-04-06 12:00', '300'),
  scan('2026-04-06 13:00', '59'),
  record('5', '2026-04-06 08:00', { '炭水化物（グラム）': '30' }),
  record('4', '2026-04-06 08:00', { '持効型インスリン値（単位）': '2' }),
  record('4', '2026-04-06 20:00', { '持効型インスリン値（単位）': '2' }),
  memo('2026-04-08 09:00', '缶詰'),
  auto('2026-04-13 08:00', '150'),
)

const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()
const cellsOf = (row: string) =>
  [...row.matchAll(/<td[^>]*>(.*?)<\/td>/g)].map((m) => (m[1] ?? '').replaceAll(/<[^>]+>/g, ''))

describe('週別サマリ', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/weekly')
    expect(res.headers.get('location')).toBe('/')
  })

  it('何も選んでいなければ最後の14日間。週ごとに見出しを付け、記録のある日だけを1日1行で並べる', async () => {
    const html = await get('/weekly')
    expect(html).toContain('<title>週別サマリ | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('2026年3月31日〜4月13日')
    expect(html).toContain('2026年4月6日（月）〜4月12日（日）の週')
    expect(html).toContain('2026年4月13日（月）〜4月13日（月）の週')
    expect(html).toContain('記録のない11日は省いています。')
  })

  it('1日の行に、平均と範囲内（自動の記録）・最低と最高（スキャンも）・食事の回数・インスリンの時刻を出す', async () => {
    const html = await get('/weekly')
    const row = /<tr><td class="day">4\/6（月）<\/td>.*?<\/tr>/.exec(html)?.[0] ?? ''
    // 平均 200、範囲内 100%、最低 59（スキャン、▼の印）、最高 300、食事 1回、インスリン 08:00・20:00
    expect(cellsOf(row).slice(2)).toEqual(['200', '100%', '▼59', '300', '1回', '08:00・20:00'])
    const memoOnly = /<tr><td class="day">4\/8（水）<\/td>.*?<\/tr>/.exec(html)?.[0] ?? ''
    expect(cellsOf(memoOnly).slice(2)).toEqual(['—', '—', '—', '—', '0回', '—'])
  })

  it('週のまとめの行は、その週の記録をまとめて出す', async () => {
    const html = await get('/weekly')
    const total = /<tr class="total">.*?<\/tr>/.exec(html)?.[0] ?? ''
    expect(cellsOf(total)).toEqual(['週のまとめ', '', '200', '100%', '▼59', '300', '1回', ''])
  })

  it('小さなグラフに食事とインスリンの時刻の印を置き、style 属性を使わない', async () => {
    const html = await get('/weekly')
    expect(html).toContain('<title>08:00  食事</title>')
    expect(html).toContain('<title>20:00  インスリン</title>')
    expect(html).not.toContain(' style=')
  })

  it('ナビの「週別サマリ」を選んでいることを示す', async () => {
    expect(await get('/weekly')).toMatch(
      /<a href="\/weekly" class="[^"]+" aria-current="page"><svg .+?<\/svg>週別サマリ<\/a>/,
    )
  })
})
