import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record, scan } from '../../testing/libreCsv'

// 作り物の記録。08時台に 4/09 100・4/10 200・4/10 300（自動）とスキャン 999。4/10 08:00 に食事とインスリン、09:00 にメモだけ
const TEXT = csv(
  auto('2026-04-09 08:10', '100'),
  auto('2026-04-10 08:00', '200'),
  auto('2026-04-10 08:45', '300'),
  scan('2026-04-10 08:20', '999'),
  record('5', '2026-04-10 08:00', { '炭水化物（グラム）': '30' }),
  record('4', '2026-04-10 08:00', { '持効型インスリン値（単位）': '2' }),
  memo('2026-04-10 09:00', '缶詰'),
  auto('2026-04-10 20:00', '150'),
)

const cells = (row: string) => [...row.matchAll(/<td>([^<]*)<\/td>/g)].map((m) => m[1])
const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()

describe('日内パターン', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/pattern')
    expect(res.headers.get('location')).toBe('/')
  })

  it('何も選んでいなければ最後の14日間。記録のある日と件数（自動の記録だけ）を書く', async () => {
    const html = await get('/pattern')
    expect(html).toContain('<title>日内パターン | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('2026年3月28日〜4月10日')
    expect(html).toContain('14日間のうち記録がある日: 2日（4件）')
  })

  it('時刻ごとの数値は、自動の記録から中央値・最低・最高を出す（スキャンは含めない）', async () => {
    const html = await get('/pattern')
    const row8 = /<tr><td>08時台<\/td>.*?<\/tr>/.exec(html)?.[0] ?? ''
    expect(cells(row8)).toEqual(['08時台', '200', '100', '300'])
    const row12 = /<tr><td>12時台<\/td>.*?<\/tr>/.exec(html)?.[0] ?? ''
    expect(cells(row12)).toEqual(['12時台', '—', '—', '—'])
  })

  it('食事とインスリンの段に、記録タイプで見分けた時刻だけ印を置く（メモだけの時刻には置かない）', async () => {
    const html = await get('/pattern')
    expect(html).toContain('<title>2026-04-10 08:00  食事</title>')
    expect(html).toContain('<title>2026-04-10 08:00  インスリン</title>')
    expect(html).not.toContain('09:00  食事')
  })

  it('週ごとの日内パターンを、記録のない週も含めて月曜〜日曜で並べる', async () => {
    const html = await get('/pattern')
    expect(html).toContain('3/28〜3/29・記録なし')
    expect(html).toContain('3/30〜4/5・記録なし')
    expect(html).toContain('4/6〜4/10・4件')
  })

  it('中央値の点に、時・値・日数・件数の説明を付ける。style 属性を使わない', async () => {
    const html = await get('/pattern')
    expect(html).toContain('<title>08時台  中央値 200 mg/dL（2日・3件）</title>')
    expect(html).not.toContain(' style=')
  })

  it('ナビの「振り返る」の「日内パターン」を選んでいることを示す', async () => {
    const html = await get('/pattern')
    expect(html).toContain('aria-label="振り返る"')
    expect(html).toMatch(/<a href="\/pattern" class="[^"]+" aria-current="page"><svg .+?<\/svg>日内パターン<\/a>/)
  })
})
