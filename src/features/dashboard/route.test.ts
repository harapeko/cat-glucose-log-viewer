import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, scan } from '../../testing/libreCsv'

// 作り物の記録。4/09: 自動 100・200。4/10: 自動 300・90、スキャン 58（最低）
const TEXT = csv(
  auto('2026-04-09 07:00', '100'),
  auto('2026-04-09 13:00', '200'),
  auto('2026-04-10 07:00', '300'),
  auto('2026-04-10 20:00', '90'),
  scan('2026-04-10 21:00', '58'),
)

const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()
const text = (html: string) => html.replaceAll(/<[^>]+>/g, ' ').replaceAll(/\s+/g, ' ')

describe('ダッシュボード', () => {
  it('何も選んでいなければ最後の14日間をふりかえる。ナビの「ダッシュボード」を選んでいることを示す', async () => {
    const html = await get('/')
    expect(html).toContain('2026年3月28日〜4月10日（14日間）')
    expect(html).toMatch(/<a href="\/" class="[^"]+" aria-current="page"><svg .+?<\/svg>ダッシュボード<\/a>/)
  })

  it('期間のまとめに、平均と件数（自動の記録）・範囲内の割合・最高と最低（スキャンも）を出す', async () => {
    const page = text(await get('/'))
    // 自動 100・200・300・90 → 平均 173、範囲内 4/4 = 100%（90 も 80〜300）。最低はスキャンの 58
    expect(page).toContain('平均 173 mg/dL')
    expect(page).toContain('目標範囲内 100 %')
    expect(page).toContain('最高 300 mg/dL')
    expect(page).toContain('最低 58 mg/dL')
    expect(page).toContain('記録 4 件')
  })

  it('低かった日を並べ、その日の日内グラフと、ケアガイドの低血糖のページへリンクする（指示は出さない）', async () => {
    const html = await get('/')
    expect(html).toContain('<a href="/daily?date=2026-04-10">4月10日（金）</a>')
    expect(text(html)).toContain('▼58')
    expect(text(html)).toContain('21:00（スキャン）')
    expect(html).toContain('<a href="/care/daily/emergency/hypoglycemia">ケアガイド「低血糖のときの対応」</a>')
  })

  it('くわしく見るページへの入口は、選んでいる期間を引き継ぐ', async () => {
    const html = await get('/?days=7')
    expect(html).toContain('href="/pattern?days=7"')
    expect(html).toContain('href="/daily?days=7&amp;view=period"')
    expect(html).toContain('href="/monthly?month=2026-04"')
  })

  it('3時間ごとの平均の棒と、目標範囲内であった時間を出す。style 属性を使わない', async () => {
    const html = await get('/')
    expect(html).toContain('aria-label="時間帯ごとの平均グルコース値"')
    expect(html).toContain('<title>6時台から3時間: 平均 200 mg/dL（2件）</title>')
    expect(html).toContain('目標範囲内であった時間')
    expect(html).not.toContain(' style=')
  })

  it('期間に記録がなければ、そう書く', async () => {
    const page = text(await get('/?end=2026-01-01'))
    expect(page).toContain('この期間の記録はありません')
  })
})
