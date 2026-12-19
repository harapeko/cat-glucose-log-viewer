import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, record, scan } from '../../testing/libreCsv'

// 作り物の記録。4/06: 自動 100・300、スキャン 59、食事1回・インスリン2回。4/13: 自動 150。3/31: 自動 200
const TEXT = csv(
  auto('2026-03-31 08:00', '200'),
  auto('2026-04-06 07:00', '100'),
  auto('2026-04-06 12:00', '300'),
  scan('2026-04-06 13:00', '59'),
  record('5', '2026-04-06 08:00', { '炭水化物（グラム）': '30' }),
  record('4', '2026-04-06 08:00', { '持効型インスリン値（単位）': '2' }),
  record('4', '2026-04-06 20:00', { '持効型インスリン値（単位）': '2' }),
  auto('2026-04-13 08:00', '150'),
)

const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()

describe('月別サマリ', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/monthly')
    expect(res.headers.get('location')).toBe('/')
  })

  it('月の指定がなければ、最後に記録がある日の月を出す。読めない月も同じ', async () => {
    for (const path of ['/monthly', '/monthly?month=2026-13']) {
      const html = await get(path)
      expect(html).toContain('<title>月別サマリ | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
      expect(html).toMatch(
        /<h1 class="[^"]+" aria-describedby="page-subtitle">月別サマリ<\/h1><p id="page-subtitle" class="[^"]+">2026年4月<\/p>/,
      )
    }
  })

  it('月のまとめに、値の記録がある日の数・平均・範囲内・最低・最高を出す', async () => {
    const html = await get('/monthly')
    // 4月: 自動 100・300・150 → 平均 183、範囲内 100%、最低 59（スキャン）、最高 300
    expect(html).toContain('値の記録がある日 2日・平均 183・範囲内 100%・最低 59・最高 300（mg/dL）')
  })

  it('月曜始まりのカレンダーに、平均・最低〜最高・食事とインスリンの回数を書く', async () => {
    const html = await get('/monthly')
    expect(html).toMatch(/<th scope="col">月<\/th><th scope="col">火<\/th>/)
    const cell = /<td><div class="day">6<\/div>.*?<\/td>/.exec(html)?.[0] ?? ''
    expect(
      cell
        .replaceAll(/<[^>]+>/g, '|')
        .split('|')
        .filter(Boolean),
    ).toEqual(['6', '200', '▼59', '〜300', '食事1・インスリン2'])
    // 4/1 は水曜日なので、1行目の月・火は月の外
    expect(html).toMatch(/<tr><td class="out"><\/td><td class="out"><\/td><td><div class="day">1<\/div>/)
  })

  it('前の月・次の月へのリンク', async () => {
    const html = await get('/monthly?month=2026-04')
    expect(html).toContain('href="/monthly?month=2026-03"')
    expect(html).toContain('href="/monthly?month=2026-05"')
    expect(await get('/monthly?month=2026-03')).toContain('値の記録がある日 1日・平均 200')
  })

  it('ナビの「月別サマリ」を選んでいることを示し、style 属性を使わない', async () => {
    const html = await get('/monthly')
    expect(html).toMatch(/<a href="\/monthly" class="[^"]+" aria-current="page"><svg .+?<\/svg>月別サマリ<\/a>/)
    expect(html).not.toContain(' style=')
  })
})
