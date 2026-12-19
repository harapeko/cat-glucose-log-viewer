import { describe, expect, it, spyOn } from 'bun:test'
import { createApp } from './app'
import { pagePolicy } from './shared/http/csp'
import { memoryCsvStore } from './shared/store/csvStore'

// Hono の JSX の型は属性名のつづり間違いを見つけないので、描いた HTML の文字列で確かめる

/** CSP のヘッダーの nonce */
const nonceOf = (res: Response): string =>
  /'nonce-([^']+)'/.exec(res.headers.get('content-security-policy') ?? '')?.[1] ?? ''
describe('createApp', () => {
  it('記録がないとき、トップは「まだ記録がありません」を HTML で返す', async () => {
    const res = await createApp({ store: memoryCsvStore() }).request('/')
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('text/html; charset=UTF-8')
    const html = await res.text()
    expect(html.startsWith('<!DOCTYPE html><html lang="ja">')).toBe(true)
    expect(html).toContain('<meta charset="utf-8"/>')
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1"/>')
    expect(html).toContain('<title>ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toMatch(
      /<main class="[^"]+">.+<p>まだ記録がありません<\/p><p><a href="\/import">CSV を読み込む<\/a><\/p><form method="post" action="\/demo".+<\/form><p lang="en">/,
    )
  })

  it('CSS は1つの <style> に書き、CSP と同じ nonce を付ける。nonce はレスポンスごとに変わり、style 属性は使わない', async () => {
    const app = createApp({ store: memoryCsvStore() })
    const [first, second] = await Promise.all([app.request('/'), app.request('/')])
    const nonce = nonceOf(first)
    expect(nonce).not.toBe('')
    expect(nonceOf(second)).not.toBe(nonce)
    const html = await first.text()
    expect(html).toContain(`<style id="hono-css" nonce="${nonce}">`)
    expect(html).toContain('background:var(--bg)')
    expect(html.match(/<style/g)).toHaveLength(1)
    expect(html).not.toContain(' style=')
  })

  it.each([
    ['/', 200],
    ['/no-such-page', 404],
  ])('%s のレスポンスにも CSP を付ける（%i）', async (path, status) => {
    const res = await createApp({ store: memoryCsvStore() }).request(path)
    expect(res.status).toBe(status)
    expect(res.headers.get('content-security-policy')).toBe(pagePolicy(nonceOf(res)))
  })

  it('CSV の置き場所を読めずに 500 を返すときも CSP を付ける', async () => {
    const broken = { ...memoryCsvStore(), load: () => Promise.reject(new Error('読めない')) }
    // Hono は 500 にしたエラーを console.error に出す。テストの出力に混ぜない
    const errorSpy = spyOn(console, 'error').mockImplementation(() => {})
    const res = await createApp({ store: broken }).request('/')
    errorSpy.mockRestore()
    expect(res.status).toBe(500)
    expect(res.headers.get('content-security-policy')).toBe(pagePolicy(nonceOf(res)))
  })
})
