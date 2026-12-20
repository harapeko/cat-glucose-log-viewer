import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { auto, csv } from '../../testing/libreCsv'
import { memoryCsvStore } from '../store/csvStore'

// 作り物の記録。夜に 60 のあたりまで下がり、いちばん低い 52 が1日の最後の記録
const TEXT = csv(
  auto('2026-04-10 00:00', '210'),
  auto('2026-04-10 22:30', '74'),
  auto('2026-04-10 23:00', '61'),
  auto('2026-04-10 23:59', '52'),
)

const chart = async (path: string) => {
  const html = await (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()
  const svgs = [...html.matchAll(/<svg [^>]*role="img".*?<\/svg>/g)].map(([svg]) => svg)
  const svg = svgs.find((s) => s.includes('低血糖</text>')) ?? ''
  const [, left, width] = /<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/.exec(svg) ?? []
  const label = /<text x="([\d.]+)"[^>]*>60 低血糖<\/text>/.exec(svg)?.[1]
  return { svg, left: Number(left), right: Number(left) + Number(width), label: Number(label) }
}

describe('低血糖の線の文字', () => {
  it.each(['/daily', '/daily?view=period', '/pattern'])(
    '%s のグラフでは、記録の線が来ない右の外に書く',
    async (path) => {
      const { right, label } = await chart(path)
      expect(right).toBeGreaterThan(0)
      expect(label).toBeGreaterThan(right)
      // 11px の文字で約 52 の幅が、グラフ全体の幅（760）に収まる
      expect(label + 52).toBeLessThanOrEqual(760)
    },
  )

  it('端の時刻でも、最高値と最低値の数字はグラフの中に収める（3けたの幅は約 28）', async () => {
    const { svg, left, right } = await chart('/daily')
    const xOf = (value: number) => Number(new RegExp(`<text x="([\\d.]+)"[^>]*>${value}</text>`).exec(svg)?.[1])
    expect(xOf(210) - 14).toBeGreaterThanOrEqual(left)
    expect(xOf(52) + 14).toBeLessThanOrEqual(right)
  })

  it('最高値と最低値の数字は、後ろの線を隠す縁取りを文字の下に描く', async () => {
    const { svg } = await chart('/daily')
    const numbers = [...svg.matchAll(/<text [^>]*font-weight="700"[^>]*>/g)].map(([tag]) => tag)
    expect(numbers).toHaveLength(2)
    for (const tag of numbers) expect(tag).toMatch(/stroke="var\(--surface\)".*paint-order="stroke"/)
  })
})
