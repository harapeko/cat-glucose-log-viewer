import { describe, expect, it, spyOn } from 'bun:test'
import { createOnFetch } from './handler'

const policy = (response: Response) => response.headers.get('Content-Security-Policy')
const onFetch = createOnFetch('/* viewer */', ['/'], 'data:image/png;base64,AAAA')
type FetchEvent = Parameters<typeof onFetch>[0]

const respond = (path: string, method = 'GET', accept = 'text/html') =>
  new Promise<Response>((resolve, reject) => {
    const event = {
      request: new Request(`http://localhost${path}`, { method, headers: { accept } }),
      respondWith: (response: Response | PromiseLike<Response>) => Promise.resolve(response).then(resolve, reject),
    }
    onFetch(event as unknown as FetchEvent)
  })

describe('Service Worker は表示用のファイルだけを返す', () => {
  it('タブのスクリプトを読み込み、ページごとに新しいスタイル用 nonce を発行する', async () => {
    const page = await respond('/')
    const next = await respond('/import')
    expect(page.status).toBe(200)
    expect(policy(page)).not.toEqual(policy(next))
    expect(policy(page)).toContain("form-action 'none'")
    expect(policy(page)).toContain("connect-src 'none'")
    expect(await page.text()).toContain('src="/viewer.js"')
    expect(await (await respond('/viewer.js')).text()).toBe('/* viewer */')
  })

  it('どのページにも、タブのアイコンを埋め込む（取りに行かせない）', async () => {
    for (const path of ['/', '/missing'])
      expect(await (await respond(path)).text()).toContain(
        '<link rel="icon" type="image/png" href="data:image/png;base64,AAAA">',
      )
  })

  it.each(['/', '/viewer.js', '/missing'])('%s では参照元を渡さず、宣言した MIME 型を使う', async (path) => {
    const { headers } = await respond(path)
    expect(headers.get('referrer-policy')).toBe('no-referrer')
    expect(headers.get('x-content-type-options')).toBe('nosniff')
  })

  it('フォームの POST を受け付けない', async () => {
    expect((await respond('/import', 'POST')).status).toBe(403)
  })

  it('存在しないページとファイルは通信に回さず404を返す', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockRejectedValue(new Error('通信に回してはいけない'))
    try {
      const page = await respond('/daily/no-such-page')
      expect(page.status).toBe(404)
      expect(await page.text()).toContain('src="/viewer.js"')
      expect((await respond('/daily/no-such-page', 'GET', '*/*')).status).toBe(404)
      expect(fetchSpy).not.toHaveBeenCalled()
    } finally {
      fetchSpy.mockRestore()
    }
  })
})
