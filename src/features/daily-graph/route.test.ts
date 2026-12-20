import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv, memo, record, scan } from '../../testing/libreCsv'

// 作り物の記録。4/10 は自動の記録が4件（最低 95）で、最高はスキャンの 340。4/11 の 00:30 が最後の記録（メモつき）
const TEXT = csv(
  memo('2026-04-08 09:00', 'メモだけの日'),
  auto('2026-04-10 07:00', '182'),
  auto('2026-04-10 07:15', '175'),
  scan('2026-04-10 08:00', '340'),
  record('5', '2026-04-10 08:00', { '炭水化物（グラム）': '30' }),
  memo('2026-04-10 08:00', '缶詰'),
  auto('2026-04-10 12:00', '95'),
  auto('2026-04-10 21:00', '320'),
  auto('2026-04-11 00:30', '150'),
  memo('2026-04-11 00:30', 'おやつ'),
)

const get = async (path: string, store = memoryCsvStore(TEXT)) => {
  const res = await createApp({ store }).request(path)
  return { res, html: await res.text() }
}

/** グラフは、広い画面の形とスマホの形の2つを描く（ByWidth）。その片方だけを取り出す */
const chartOf = (html: string, shape: 'wide' | 'narrow') =>
  new RegExp(`data-chart="${shape}">(<svg .*?</svg>)`).exec(html)?.[1] ?? ''

describe('トップ', () => {
  it('血糖値の記録があれば、ダッシュボードを出す', async () => {
    const { res, html } = await get('/')
    expect(res.status).toBe(200)
    expect(html).toContain('<title>ダッシュボード | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
  })

  it('残してある CSV を今の読み方で読めなければ、読み込み直すよう伝える', async () => {
    const { res, html } = await get('/', memoryCsvStore(csv(auto('2026-04-10 7:00', '182'))))
    expect(res.status).toBe(200)
    expect(html).toContain('前に読み込んだ CSV を、今の読み方では読めませんでした。')
  })

  it('CSV に血糖値の記録が1件もなければ、記録がないときの画面のまま', async () => {
    const { html } = await get('/', memoryCsvStore(csv(memo('2026-04-10 08:00', '缶詰'))))
    expect(html).toContain('まだ記録がありません')
  })
})

describe('日内グラフ（1日）', () => {
  it('記録がなければトップに戻す', async () => {
    for (const store of [memoryCsvStore(), memoryCsvStore(csv(memo('2026-04-10 08:00', '缶詰')))]) {
      const { res } = await get('/daily', store)
      expect(res.status).toBe(302)
      expect(res.headers.get('location')).toBe('/')
    }
  })

  it('日付の指定がなければ、最後の記録の日を出す', async () => {
    const { html } = await get('/daily')
    expect(html).toContain('2026年4月11日（土）')
    expect(html).toContain('15分ごとの記録 1件')
  })

  it('見出し・件数・最高と最低・凡例を出す', async () => {
    const { html } = await get('/daily?date=2026-04-10')
    expect(html).toContain('<title>日内グラフ | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toMatch(
      /<h1 class="[^"]+" aria-describedby="page-subtitle">日内グラフ<\/h1><p id="page-subtitle" class="[^"]+">2026年4月10日（金）<\/p>/,
    )
    expect(html).toContain('15分ごとの記録 4件')
    expect(html).toMatch(/font-weight="700" fill="var\(--ink\)">340<\/text>/)
    expect(html).toMatch(/font-weight="700" fill="var\(--ink\)">95<\/text>/)
    expect(html).toContain('変動範囲の目安 80–300')
    expect(html).toContain('理想的な最低値 80–150')
    expect(html).toContain('明らかな低血糖 60未満')
    expect(html).toContain('（mg/dL、2026年 AAHA ガイドライン（インスリン治療中の猫））')
    expect(html).toContain('3時間を超えて記録があいたところは細い点線で結んでいます')
  })

  it('線は自動の記録だけで引き、3時間を超えてあいた所で区切る（スキャンの値は線に入れない）', async () => {
    const { html } = await get('/daily?date=2026-04-10')
    // 07:00・07:15 / 12:00 / 21:00。スキャンの 08:00 を入れると、最初の線が3点になる
    for (const shape of ['wide', 'narrow'] as const) {
      const lines = [...chartOf(html, shape).matchAll(/<polyline points="([^"]*)"/g)]
      expect(lines.map((m) => (m[1] ?? '').split(' ').length)).toEqual([2, 1, 1])
    }
  })

  it('最高がスキャンの値なら、その場所に点を置き、説明に時刻と値を書く', async () => {
    const { html } = await get('/daily?date=2026-04-10')
    expect(chartOf(html, 'wide').match(/data-scan-extreme/g)).toHaveLength(1)
    expect(html).toContain('<title>08:00  340 mg/dL（スキャン）</title>')
  })

  it('インスリン・食事・メモを付けた時刻に印を置き、内容を説明に書く', async () => {
    const { html } = await get('/daily?date=2026-04-10')
    expect(chartOf(html, 'wide').match(/data-note-mark/g)).toHaveLength(1)
    expect(html).toContain('<title>08:00  食事30g／缶詰</title>')
  })

  it('18時からなら、翌日の18時までを続けて出し、日付の変わり目に翌日の月日を書く', async () => {
    const { html } = await get('/daily?date=2026-04-10&from=18')
    expect(html).toContain('2026年4月10日（金） 18:00 〜 4月11日（土） 18:00')
    expect(html).toContain('15分ごとの記録 2件')
    expect(html).toContain('>4/11</text>')
    // 翌日の記録の時刻には月日を添える
    expect(html).toContain('<title>4/11 00:30  おやつ</title>')
  })

  it('前の日・次の日・何時からのリンクと、日付を選ぶフォームは「何時から」を引き継ぐ', async () => {
    const { html } = await get('/daily?date=2026-04-10&from=18')
    expect(html).toContain('href="/daily?date=2026-04-09&amp;from=18"')
    expect(html).toContain('href="/daily?date=2026-04-11&amp;from=18"')
    expect(html).toContain('href="/daily?date=2026-04-10&amp;from=6"')
    expect(html).toContain('<input type="hidden" name="from" value="18"/>')
    expect(html).toContain('<input type="date" name="date" value="2026-04-10"')
  })

  it('記録のない日は、記録がないことを書く（0時からとそれ以外で文が違う）', async () => {
    expect((await get('/daily?date=2026-04-01')).html).toContain('この日の記録はありません')
    expect((await get('/daily?date=2026-04-01&from=6')).html).toContain('表示中の24時間の記録はありません')
  })

  it('style 属性を使わない（CSP で止まる）', async () => {
    const { html } = await get('/daily?date=2026-04-10&from=18')
    expect(html).not.toContain(' style=')
  })
})

describe('日内グラフ（期間）', () => {
  it('何も選んでいなければ最後の14日間。記録のある日だけを1日1枚で並べ、省いた日の数を書く', async () => {
    const { html } = await get('/daily?view=period')
    expect(html).toContain('2026年3月29日〜4月11日（14日間）')
    expect(html.match(/<h2 class="[^"]+">2026年4月\d+日（.）<\/h2>/g)).toEqual([
      expect.stringContaining('4月8日（水）'),
      expect.stringContaining('4月10日（金）'),
      expect.stringContaining('4月11日（土）'),
    ])
    expect(html).toContain('記録のない11日は省いています。')
    expect(html).toMatch(/aria-current="true" class="[^"]+">14日間<\/a>/)
  })

  it('1日のカードに、平均（自動の記録）・最低と最高（スキャンも）・1時間ごとの表・インスリンと食事とメモを出す', async () => {
    const { html } = await get('/daily?view=period')
    expect(html).toContain('平均 193・最低 95・最高 340（mg/dL）')
    expect(html).toContain('aria-label="1時間ごとの最高と最低"')
    expect(html).toContain('<li><time>08:00</time>食事30g／缶詰</li>')
  })

  it('値の記録がない日は、グラフのかわりにそう書き、メモを出す', async () => {
    const { html } = await get('/daily?view=period')
    expect(html).toContain('値の記録はありません（メモ・食事・インスリンだけの日）')
    expect(html).toContain('<li><time>09:00</time>メモだけの日</li>')
  })

  it('日数のタブと「いつから」の欄は、見ている見方を引き継ぐ', async () => {
    const { html } = await get('/daily?view=period&days=7')
    expect(html).toContain('href="/daily?view=period&amp;days=30"')
    expect(html).toContain('<input type="hidden" name="view" value="period"/>')
    expect(html).toMatch(/<input type="date" name="start" value="2026-04-05" min="2026-04-05" max="2026-04-11"/)
    // 期間が記録の最初の日より後から始まるときは、記録の最初の日まで選べる
    expect((await get('/daily?view=period&start=2026-04-11')).html).toMatch(
      /<input type="date" name="start" value="2026-04-11" min="2026-04-10" max="2026-04-11"/,
    )
  })

  it('「1日」と「期間」のタブで行き来でき、「18時から」も持ち回る', async () => {
    const day = (await get('/daily?date=2026-04-10&from=18')).html
    expect(day).toContain('href="/daily?view=period&amp;end=2026-04-11&amp;from=18"')
    const period = (await get('/daily?view=period&end=2026-04-11&from=18')).html
    expect(period).toContain('href="/daily?date=2026-04-11&amp;from=18"')
  })

  it('期間に記録がなければ、そう書く', async () => {
    const { html } = await get('/daily?view=period&end=2026-01-01')
    expect(html).toContain('この期間の記録はありません')
    expect(html).toContain('記録のない14日は省いています。')
  })
})
