import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv } from '../../testing/libreCsv'

const OLD = csv(auto('2026-04-01 07:00', '120'))
const NEW = csv(auto('2026-04-10 07:00', '182'))

/** CSV のファイルを選んで送ったときの要求 */
const post = (body?: FormData, path = '/import') =>
  new Request(`http://localhost${path}`, {
    method: 'POST',
    body: body ?? null,
    headers: { origin: 'http://localhost' },
  })

const withFile = (text: string) => {
  const body = new FormData()
  body.set('csv', new File([text], 'glucose.csv', { type: 'text/csv' }))
  return body
}

/** この CSV を置いたときの（なければ記録がないときの）トップの HTML */
const top = async (text?: string) => (await createApp({ store: memoryCsvStore(text) }).request('/')).text()

describe('CSV を読み込む画面', () => {
  it('決めた文言と、CSV を選んで送るフォームを出す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/import')
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(html).toContain('<title>CSV を読み込む | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain(
      'LibreView からダウンロードした CSV を選んでください。読み込んだ記録は、このブラウザの中で表示するだけで、外部へは送りません。',
    )
    expect(html).toMatch(/<form method="post" action="\/import" enctype="multipart\/form-data"/)
    expect(html).toContain('<input type="file" name="csv" accept=".csv,text/csv" required="" class="')
  })

  it('LibreView から CSV をダウンロードする手順を、別のタブで開くリンクと図つきで出す', async () => {
    const html = await (await createApp({ store: memoryCsvStore() }).request('/import')).text()
    expect(html).toContain('CSV のダウンロードのしかた')
    expect(html).toContain(
      '<a href="https://www.libreview.com/" target="_blank" rel="noopener noreferrer">LibreView</a> にログインします。',
    )
    expect(html).toContain('右上の「グルコースデータのダウンロード」を押します。')
    expect(html).toContain('「ダウンロード」を押します。CSV ファイルが保存されます。')
    expect(html.match(/<svg [^>]*viewBox="0 0 240 140" aria-hidden="true"/g)).toHaveLength(3)
  })

  it('手順のページへのリンクを、CSV を選ぶ画面の手順に出す。手順のページには、同じ手順と図を出してリンクは付けない', async () => {
    const app = createApp({ store: memoryCsvStore() })
    const link = '<a href="/import/download">LibreView から CSV をダウンロードする手順</a>'
    expect(await (await app.request('/import')).text()).toContain(link)
    expect(await top()).toContain(link)

    const res = await app.request('/import/download')
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(html).toContain('<title>LibreView から CSV をダウンロードする手順 | ねこ血糖ログビューア')
    expect(html).toContain('「ダウンロード」を押します。CSV ファイルが保存されます。')
    expect(html.match(/<svg [^>]*viewBox="0 0 240 140" aria-hidden="true"/g)).toHaveLength(3)
    expect(html).toContain('<a href="/import">CSV を読み込む</a>')
    expect(html).not.toContain(link)
  })

  it('記録がないときのトップにも、同じフォームとダウンロードの手順を出す。記録があれば出さない', async () => {
    const empty = await top()
    expect(empty).toMatch(/<form method="post" action="\/import" enctype="multipart\/form-data"/)
    expect(empty).toContain('CSV のダウンロードのしかた')
    expect(await top(NEW)).not.toContain('action="/import"')
  })

  it('読める CSV なら、元の CSV をそのまま残し（前のものは置き換える）、303 でトップへ移る', async () => {
    const store = memoryCsvStore(OLD)
    const res = await createApp({ store }).request(post(withFile(NEW)))
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/')
    expect(await store.load()).toBe(NEW)
  })

  it('読み込んだあとのトップは、新しい記録のダッシュボードを出す', async () => {
    const store = memoryCsvStore()
    const app = createApp({ store })
    await app.request(post(withFile(NEW)))
    expect(await (await app.request('/')).text()).toContain('2026年3月28日〜4月10日（14日間）')
    expect(await (await app.request('/daily')).text()).toContain('2026年4月10日（金）')
  })

  it('読めない CSV なら、理由を出して 400 を返し、前の CSV を残す', async () => {
    const store = memoryCsvStore(OLD)
    const res = await createApp({ store }).request(post(withFile(csv(auto('2026-04-10 7:00', '182')))))
    const html = await res.text()
    expect(res.status).toBe(400)
    expect(html).toContain('次の理由で、この CSV を読み込めませんでした。前に読み込んだ記録は、そのまま残っています。')
    expect(html).toContain('<li>3行目: 日時「2026-04-10 7:00」を読めません。</li>')
    expect(html).not.toContain('ほか')
    expect(await store.load()).toBe(OLD)
  })

  it('読めない理由は20件まで出し、残りは数だけ書く', async () => {
    const rows = Array.from({ length: 25 }, (_, i) => auto(`2026-04-10 07:${String(i).padStart(2, '0')}`, 'x'))
    const html = await (await createApp({ store: memoryCsvStore() }).request(post(withFile(csv(...rows))))).text()
    const alert = /<div class="[^"]+" role="alert">.*?<\/div>/.exec(html)?.[0] ?? ''
    expect(alert.match(/<li>/g)).toHaveLength(20)
    expect(html).toContain('<li>22行目: 血糖値「x」を数として読めません。</li>')
    expect(html).toContain('<p>ほか 5 件</p>')
  })

  it.each([
    ['ファイルがない', new FormData()],
    ['空のファイル', withFile('')],
    [
      'ファイルでなく文字',
      (() => {
        const body = new FormData()
        body.set('csv', NEW)
        return body
      })(),
    ],
  ])('%s なら、選ぶよう伝えて 400 を返し、何も残さない', async (_, body) => {
    const store = memoryCsvStore()
    const res = await createApp({ store }).request(post(body))
    expect(res.status).toBe(400)
    expect(await res.text()).toContain('CSV ファイルを選んでください。')
    expect(await store.load()).toBeUndefined()
  })

  it.each([
    ['ほかのサイト', 'https://example.com'],
    ['わからない', 'null'],
    ['書いていない', undefined],
  ])('送ったページの Origin が%sなら、403 を返し、CSV を残さない', async (_, origin) => {
    const store = memoryCsvStore(OLD)
    const headers: Record<string, string> = origin === undefined ? {} : { origin }
    const request = new Request('http://localhost/import', { method: 'POST', body: withFile(NEW), headers })
    const res = await createApp({ store }).request(request)
    expect(res.status).toBe(403)
    expect(await store.load()).toBe(OLD)
  })

  it.each([
    ['1行目に生成者がない', csv().replace('生成者', '作成者'), '1行目に「生成者」がありません。'],
    ['列がない', csv().replace('メモ', 'めも'), '<li>「メモ」の列がありません。</li>'],
    [
      '量が数でない',
      csv({ タイムスタンプ測定器: '2026-04-10 08:00', 記録タイプ: '5', '炭水化物（グラム）': 'a' }),
      '<li>3行目: 「炭水化物（グラム）」の「a」を数として読めません。</li>',
    ],
  ])('%s ときの理由を、辞書の文で出す', async (_, text, expected) => {
    const html = await (await createApp({ store: memoryCsvStore() }).request(post(withFile(text)))).text()
    expect(html).toContain(expected)
  })
})

describe('置き換える前の確認と「全部消す」', () => {
  const OTHER = NEW.replace('生成者,テスト ユーザー', '生成者,別の ユーザー')

  it('読み込む画面に、再読み込みなどで表示が消える説明と、共用の端末への一文を出す。「全部消す」は残してあるときだけ', async () => {
    const empty = await (await createApp({ store: memoryCsvStore() }).request('/import')).text()
    expect(empty).toContain(
      '再読み込みしたりタブを閉じたりすると、表示は消えます。続けて見るには、もう一度 CSV を選んでください。',
    )
    expect(empty).toContain('共用の端末では、見終わったら『全部消す』を押してください。')
    expect(empty).not.toContain('action="/import/clear"')
    const stored = await (await createApp({ store: memoryCsvStore(OLD) }).request('/import')).text()
    expect(stored).toMatch(
      /<form method="post" action="\/import\/clear"><button type="submit" class="[^"]+">全部消す<\/button>/,
    )
  })

  it('生成者が前と違えば置き換えずに確かめ、選んだ CSV は確認を待つ置き場所に残す', async () => {
    const store = memoryCsvStore(OLD)
    const res = await createApp({ store }).request(post(withFile(OTHER)))
    const html = await res.text()
    expect(res.status).toBe(200)
    expect(html).toContain('<title>CSV を置き換える前に | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('今の記録を、選んだ CSV で置き換えますか。')
    expect(html).toContain('<li>生成者が前と違います（前: テスト ユーザーさん／今: 別の ユーザーさん）。</li>')
    expect(html).toMatch(/action="\/import\/confirm"><button type="submit" class="[^"]+">置き換える</)
    expect(html).toMatch(/action="\/import\/cancel"><button type="submit" class="[^"]+">やめる</)
    expect([await store.load(), await store.load('pending')]).toEqual([OLD, OTHER])
  })

  it('今の記録より前の日までしか入っていなければ、前と今の最後の日を出して確かめる', async () => {
    const html = await (await createApp({ store: memoryCsvStore(NEW) }).request(post(withFile(OLD)))).text()
    expect(html).toContain(
      '<li>選んだ CSV には、今の記録より前の日までしか入っていません（前: 2026年4月10日（金）まで／今: 2026年4月1日（水）まで）。</li>',
    )
  })

  it('「置き換える」で確認を待つ CSV を今の記録にし、トップへ移る', async () => {
    const store = memoryCsvStore(OLD)
    await store.save(OTHER, 'pending')
    const res = await createApp({ store }).request(post(undefined, '/import/confirm'))
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/')
    expect([await store.load(), await store.load('pending')]).toEqual([OTHER, undefined])
  })

  it('確認を待つ CSV がなければ、「置き換える」は何もせず読み込む画面へ戻る', async () => {
    const store = memoryCsvStore(OLD)
    const res = await createApp({ store }).request(post(undefined, '/import/confirm'))
    expect(res.headers.get('location')).toBe('/import')
    expect(await store.load()).toBe(OLD)
  })

  it('「やめる」で確認を待つ CSV を消し、今の記録は残して読み込む画面へ戻る', async () => {
    const store = memoryCsvStore(OLD)
    await store.save(OTHER, 'pending')
    const res = await createApp({ store }).request(post(undefined, '/import/cancel'))
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/import')
    expect([await store.load(), await store.load('pending')]).toEqual([OLD, undefined])
  })

  it('「全部消す」で残してある CSV をすべて消し、トップへ移る（記録がないときの画面になる）', async () => {
    const store = memoryCsvStore(OLD)
    await store.save(OTHER, 'pending')
    const app = createApp({ store })
    const res = await app.request(post(undefined, '/import/clear'))
    expect(res.status).toBe(303)
    expect(res.headers.get('location')).toBe('/')
    expect([await store.load(), await store.load('pending')]).toEqual([undefined, undefined])
    expect(await (await app.request('/')).text()).toContain('まだ記録がありません')
  })

  it('ほかのサイトから送られた「全部消す」は受けない', async () => {
    const store = memoryCsvStore(OLD)
    const request = new Request('http://localhost/import/clear', {
      method: 'POST',
      headers: { origin: 'https://example.com' },
    })
    expect((await createApp({ store }).request(request)).status).toBe(403)
    expect(await store.load()).toBe(OLD)
  })
})

describe('読むだけの要求', () => {
  it('GET と HEAD は Origin を見ない（403 にしない）', async () => {
    const app = createApp({ store: memoryCsvStore() })
    expect((await app.request(new Request('http://localhost/import', { method: 'HEAD' }))).status).toBe(200)
    expect((await app.request(new Request('http://localhost/import'))).status).toBe(200)
  })
})
