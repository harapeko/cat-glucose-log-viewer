import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { auto, csv, record } from '../../testing/libreCsv'
import { memoryCsvStore } from '../store/csvStore'

// 作り物の記録。食事とインスリンの段も出るように、1件ずつ入れる
const TEXT = csv(
  auto('2026-04-10 00:00', '210'),
  auto('2026-04-10 07:00', '182'),
  record('5', '2026-04-10 07:30', { '炭水化物（グラム）': '30' }),
  record('4', '2026-04-10 08:00', { '持効型インスリン値（単位）': '1' }),
  auto('2026-04-10 23:45', '95'),
)

const charts = async (path: string) => {
  const html = await (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()
  const of = (shape: string) => new RegExp(`data-chart="${shape}">(<svg .*?</svg>)`).exec(html)?.[1] ?? ''
  return { wide: of('wide'), narrow: of('narrow') }
}
const widthOf = (svg: string) => Number(/viewBox="0 0 (\d+) /.exec(svg)?.[1])
const sizesOf = (svg: string) => [...svg.matchAll(/font-size="(\d+)"/g)].map((m) => Number(m[1]))
const timesOf = (svg: string) => [...svg.matchAll(/>(\d\d:00)<\/text>/g)].map((m) => m[1])

describe('グラフの2つの形', () => {
  it.each(['/', '/daily', '/daily?view=period', '/pattern'])(
    '%s のスマホの形は、幅 350px まで縮めても文字が 10px を下回らない',
    async (path) => {
      const { narrow } = await charts(path)
      expect(sizesOf(narrow).length).toBeGreaterThan(0)
      expect((Math.min(...sizesOf(narrow)) * 350) / widthOf(narrow)).toBeGreaterThan(10)
    },
  )

  it.each(['/', '/daily', '/pattern'])('%s の時刻は、広い形では3時間ごと、スマホの形では6時間ごと', async (path) => {
    const { wide, narrow } = await charts(path)
    expect(timesOf(wide)).toHaveLength(9)
    expect(timesOf(narrow)).toEqual(['00:00', '06:00', '12:00', '18:00', '24:00'])
  })

  it('日内パターンの食事とインスリンの文字は、スマホでは線の右に書き、はみ出さない', async () => {
    const { narrow } = await charts('/pattern')
    const x = Number(/<text x="([\d.]+)"[^>]*>インスリン<\/text>/.exec(narrow)?.[1])
    expect(x).toBeGreaterThan(Number(/<line x1="[\d.]+" x2="([\d.]+)"/.exec(narrow)?.[1]))
    // 11px の5文字
    expect(x + 55).toBeLessThanOrEqual(widthOf(narrow))
  })
})
