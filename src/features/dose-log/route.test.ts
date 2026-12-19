import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record, scan } from '../../testing/libreCsv'

// 作り物の記録。4/10 08:50 食事 20g と缶詰、09:00 に持効型 5・超速効型 2、21:00 に 3、4/11 00:30 に 1（翌日の朝）
const TEXT = csv(
  auto('2026-04-10 08:45', '300'),
  record('5', '2026-04-10 08:50', { '炭水化物（グラム）': '20' }),
  memo('2026-04-10 08:50', '缶詰'),
  record('4', '2026-04-10 09:00', { '持効型インスリン値（単位）': '5', '超速効型インスリン値（単位）': '2' }),
  auto('2026-04-10 12:00', '150'),
  scan('2026-04-10 14:00', '58'),
  record('4', '2026-04-10 21:00', { '持効型インスリン値（単位）': '3' }),
  auto('2026-04-10 23:00', '200'),
  record('4', '2026-04-11 00:30', { '持効型インスリン値（単位）': '1' }),
  auto('2026-04-11 03:00', '180'),
)

const get = async (path: string) => (await createApp({ store: memoryCsvStore(TEXT) }).request(path)).text()
const text = (html: string) => html.replaceAll(/<[^>]+>/g, ' ').replaceAll(/\s+/g, ' ')

describe('投与と食事の記録', () => {
  it('記録がなければトップに戻す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/doses')
    expect(res.headers.get('location')).toBe('/')
  })

  it('朝・夜の注射は15時で分け、0時を過ぎた注射は翌日の朝に入れる。単位は並べて足さない', async () => {
    const html = await get('/doses')
    expect(html).toContain('<title>投与と食事の記録 | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(text(html)).toContain('09:00 5単位・2単位')
    expect(text(html)).toContain('21:00 3単位')
    expect(text(html)).toMatch(/4月11日（土） 00:30 1単位/)
    expect(html).not.toContain('7単位')
  })

  it('注射前の食事・食前と打つ前の値・最低（スキャンなら S）を書く', async () => {
    const page = text(await get('/doses'))
    expect(page).toContain('08:50（10分前）')
    expect(page).toContain('食前・打つ前 300（08:45）')
    expect(page).toContain('14:00 / +5:00 S')
  })

  it('食べたものには食事とメモを書き、インスリンは書かない。量の欄の注記と15時の区切りを説明に書く', async () => {
    const html = await get('/doses')
    expect(html).toContain('<li>08:50 食事20g／缶詰</li>')
    expect(html).toContain('朝: 15時より前の注射／夜: 15時からの注射。')
    expect(html).toContain('量は、リブレの『炭水化物（グラム）』の欄に入れた数です。')
  })

  it('列の幅はクラスで付け、style 属性を使わない。ナビの「投与と食事の記録」を選んでいることを示す', async () => {
    const html = await get('/doses')
    expect(html).not.toContain(' style=')
    expect(html).toMatch(/<a href="\/doses" class="[^"]+" aria-current="page"><svg .+?<\/svg>投与と食事の記録<\/a>/)
  })
})
