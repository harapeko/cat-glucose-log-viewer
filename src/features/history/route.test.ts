import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record, scan } from '../../testing/libreCsv'

// 作り物の記録。4/10 は自動の記録 3件（平均 150）とスキャン、08:00 に食事とメモ、08:30 にメモ（近い自動の記録なし）
const TEXT = csv(
  auto('2026-04-10 07:58', '100'),
  auto('2026-04-10 08:13', '200'),
  scan('2026-04-10 08:20', '999'),
  record('5', '2026-04-10 08:00', { '炭水化物（グラム）': '30' }),
  memo('2026-04-10 08:00', '缶詰'),
  memo('2026-04-10 10:00', '遠いメモ'),
  auto('2026-04-10 12:00', '150'),
  auto('2026-04-11 07:00', '55'),
)

const get = async (path: string, text = TEXT) => {
  const res = await createApp({ store: memoryCsvStore(text) }).request(path)
  return { res, html: await res.text() }
}

describe('履歴', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/history')
    expect(res.headers.get('location')).toBe('/')
  })

  it('何も選んでいなければ最後の14日間。説明を出す', async () => {
    const { html } = await get('/history')
    expect(html).toContain('<title>履歴 | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('2026年3月29日〜4月11日（14日間）')
    expect(html).toContain('メモの行の値は、その時刻の前後8分以内でいちばん近い自動記録です（スキャンは出しません）。')
  })

  it('1日ごとに、件数・平均（自動の記録から）・日内グラフへのリンクを出す', async () => {
    const { html } = await get('/history')
    expect(html).toContain('自動記録 3件・メモ 2件・平均 150 mg/dL・<a class=')
    expect(html).toContain('href="/daily?date=2026-04-10">グラフ</a>')
    expect(html).toContain('自動記録 1件・メモ 0件・平均 55 mg/dL')
  })

  it('自動の記録の行のあいだに、インスリン・食事・メモの行を時刻の順に差し込み、近い自動の記録の値を添える', async () => {
    const { html } = await get('/history?start=2026-04-10&end=2026-04-10')
    const rows = [...html.matchAll(/<li class="[^"]+"><span class="[^"]+">(\d\d:\d\d)<\/span>(.*?)<\/li>/g)].map(
      (m) => `${m[1]} ${(m[2] ?? '').replaceAll(/<[^>]+>/g, '')}`,
    )
    expect(rows).toEqual([
      '07:58 100mg/dL',
      '08:00 100mg/dL食事30g／缶詰',
      '08:13 200mg/dL',
      '10:00 —遠いメモ',
      '12:00 150mg/dL',
    ])
    expect(html).toContain('title="07:58 の自動記録"')
  })

  it('値の点の色はクラスで付ける（style 属性を使わない）', async () => {
    const { html } = await get('/history')
    expect(html).not.toContain(' style=')
  })

  it('ナビの「履歴」を選んでいることを示す', async () => {
    const { html } = await get('/history')
    expect(html).toMatch(/<a href="\/history" class="[^"]+" aria-current="page"><svg .+?<\/svg>履歴<\/a>/)
  })
})
