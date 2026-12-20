import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { ja } from '../../shared/i18n/ja'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record } from '../../testing/libreCsv'

const { title, rows, notes } = ja.importCsv.examples
const LINK = `<a href="/import#examples">${title}</a>`

const get = async (path: string, text?: string) =>
  (await createApp({ store: memoryCsvStore(text) }).request(path)).text()

// 入力例の表と同じ入力の、作り物の CSV。時刻は表の行の順に1時間ずつ
const TEXT = csv(
  record('5', '2026-04-10 07:00', { '炭水化物（グラム）': '30' }),
  record('5', '2026-04-10 08:00', { '炭水化物（グラム）': '30', メモ: 'ドライ' }),
  record('4', '2026-04-10 09:00', { '持効型インスリン値（単位）': '1' }),
  memo('2026-04-10 10:00', 'よく寝ていた'),
  memo('2026-04-10 11:00', 'ドライ30g'),
  auto('2026-04-10 12:00', '180'),
  record('4', '2026-04-10 20:00', { '超速効型インスリン値（単位）': '1' }),
  record('5', '2026-04-10 20:00', { '炭水化物（グラム）': '30' }),
)

describe('リブレのアプリでの入力例', () => {
  it('読み込む画面と、記録がないときのトップに出す', async () => {
    for (const html of [await get('/import'), await get('/')]) {
      expect(html).toMatch(new RegExp(`<h2 id="examples" class="[^"]+">${title}</h2>`))
      expect(html).toContain('<td>食事とコメント</td><td>グラムに「30」、コメントに「ドライ」</td>')
      for (const note of notes) expect(html).toContain(`<li>${note}</li>`)
    }
  })

  it('表の「このサイトでの表示」は、同じ入力の CSV を読み込んだときの履歴の書き方と同じ', async () => {
    const html = await get('/history', TEXT)
    expect(rows).toHaveLength(4)
    for (const [, , shown] of rows) expect(html).toContain(`>${shown}<`)
  })

  it('説明のとおり、コメントだけのフードは投与と食事の記録に出ず、同じ時刻の食事は「同時刻」と書く', async () => {
    const html = await get('/doses', TEXT)
    expect(html).toContain('<li>08:00 食事30g／ドライ</li>')
    expect(html).not.toContain('ドライ30g')
    expect(html).toContain('20:00（同時刻）')
    // 持効型（9時）も超速効型（20時）も、同じ書き方
    expect(html.match(/<\/strong> 1単位/g)).toHaveLength(2)
  })

  it('投与と食事の記録（注射も食事もないときも）と履歴から、入力例へリンクする', async () => {
    const noCare = csv(auto('2026-04-10 12:00', '180'))
    expect(await get('/doses', TEXT)).toContain(LINK)
    expect(await get('/doses', noCare)).toContain(LINK)
    expect(await get('/history', TEXT)).toContain(`<a class="no-print" href="/import#examples">${title}</a>`)
  })
})
