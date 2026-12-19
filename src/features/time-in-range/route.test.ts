import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, scan } from '../../testing/libreCsv'

// 作り物の記録（4/10、自動の記録 4件: 55・120・250・350。スキャンの 500 は数えない）
const TEXT = csv(
  auto('2026-04-10 07:00', '55'),
  auto('2026-04-10 08:00', '120'),
  auto('2026-04-10 09:00', '250'),
  auto('2026-04-10 10:00', '350'),
  scan('2026-04-10 11:00', '500'),
)

const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()

describe('目標範囲内であった時間', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/time-in-range')
    expect(res.headers.get('location')).toBe('/')
  })

  it('100 ずつの段ごとに、自動の記録の件数の割合を出す（段は記録全体の最高値 500 の段まで）', async () => {
    const html = await get('/time-in-range')
    const rows = [
      ...html.matchAll(/<span class="[^"]+">([^<]+)<\/span><svg[^>]*><rect width="(\d+)%"[^>]*fill="([^"]+)"/g),
    ].map((m) => [m[1], m[2], m[3]])
    expect(rows).toEqual([
      ['401–500', '0', 'var(--step-401-500)'],
      ['301–400', '25', 'var(--step-301-400)'],
      ['201–300', '25', 'var(--step-201-300)'],
      ['101–200', '25', 'var(--step-101-200)'],
      ['80–100', '0', 'var(--step-80-100)'],
      ['60–79', '0', 'var(--band-low)'],
      ['60未満', '25', 'var(--band-hypo)'],
    ])
    expect(html).toContain(
      '目標範囲（猫の血糖変動範囲の目安）: 80–300 mg/dL・2026年 AAHA ガイドライン（インスリン治療中の猫）',
    )
    expect(html).toContain('14日間のうち記録がある日: 1日（4件）')
  })

  it('週ごとの帯は左から低い順に件数の割合の幅で並べ、範囲内の割合を添える。記録のない週は「記録なし」', async () => {
    const html = await get('/time-in-range')
    expect(html).toContain('範囲内 50%（4件）')
    expect(html).toContain('<title>60未満: 25%（1件）</title>')
    expect(html).toMatch(/<rect x="0%" width="25%" height="100%" fill="var\(--band-hypo\)">/)
    expect(html).toMatch(/<rect x="25%" width="25%" height="100%" fill="var\(--step-101-200\)">/)
    expect(html).toContain('記録なし')
  })

  it('幅は SVG の属性で書き、style 属性を使わない', async () => {
    expect(await get('/time-in-range')).not.toContain(' style=')
  })

  it('ナビの「目標範囲内の時間」を選んでいることを示す', async () => {
    expect(await get('/time-in-range')).toMatch(
      /<a href="\/time-in-range" class="[^"]+" aria-current="page"><svg .+?<\/svg>目標範囲内の時間<\/a>/,
    )
  })
})
