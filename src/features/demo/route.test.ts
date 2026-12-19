import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { demoCsv } from '../../shared/libre/demoCsv'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { auto, csv } from '../../testing/libreCsv'

const OWN = csv(auto('2026-04-10 07:00', '182'))
const NOTICE = 'DEMO を表示しています。記録はすべて作り物で、治療の目安にはなりません。'
const BUTTON = '<form method="post" action="/demo"'

const post = (path: string, body?: FormData) =>
  new Request(`http://localhost${path}`, {
    method: 'POST',
    body: body ?? null,
    headers: { origin: 'http://localhost' },
  })
const html = async (path: string, text?: string) =>
  (await createApp({ store: memoryCsvStore(text) }).request(path)).text()

describe('DEMO', () => {
  it('押すと作り物の記録を置き、トップへ移ってダッシュボードを出す', async () => {
    const store = memoryCsvStore()
    const app = createApp({ store })
    const res = await app.request(post('/demo'))
    expect([res.status, res.headers.get('location')]).toEqual([303, '/'])
    expect(await store.load()).toBe(demoCsv())
    expect(await (await app.request('/')).text()).toContain('2026年10月18日〜10月31日（14日間）')
  })

  it('自分の CSV を読み込んであるときは、置き換えない', async () => {
    const store = memoryCsvStore(OWN)
    await createApp({ store }).request(post('/demo'))
    expect(await store.load()).toBe(OWN)
  })

  it('ボタンは、読めた記録がないときのトップと読み込む画面に出す', async () => {
    for (const path of ['/', '/import']) {
      expect(await html(path)).toContain(BUTTON)
      expect(await html(path, OWN)).not.toContain(BUTTON)
    }
  })

  it('どの画面でも名前の所に作り物だと出し、記録を扱う画面では上にも出す。ケアガイドの文章の上には出さない', async () => {
    for (const path of ['/', '/daily', '/doses', '/import', '/care', '/about'])
      expect(await html(path, demoCsv())).toMatch(/<span class="[^"]+">DEMO（作り物の記録）<\/span>/)
    for (const path of ['/', '/daily', '/doses', '/import']) expect(await html(path, demoCsv())).toContain(NOTICE)
    for (const path of ['/care', '/about']) expect(await html(path, demoCsv())).not.toContain(NOTICE)
  })

  it('自分の CSV の画面には、DEMO の表示を出さない', async () => {
    expect(await html('/', OWN)).not.toContain('DEMO')
  })

  it('DEMO のあとに自分の CSV を読み込むと、確かめずに置き換える', async () => {
    const store = memoryCsvStore(demoCsv())
    const body = new FormData()
    body.set('csv', new File([OWN], 'glucose.csv', { type: 'text/csv' }))
    const res = await createApp({ store }).request(post('/import', body))
    expect(res.status).toBe(303)
    expect(await store.load()).toBe(OWN)
  })
})
