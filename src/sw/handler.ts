import { handle } from '@hono/service-worker'
import { Hono } from 'hono'
import { COMMON_HEADERS, createNonce, pagePolicy } from '../shared/http/csp'

// 記録と無関係な外枠だけを返す。実際のページ（404 を含む）はタブ内の Hono が描く。
const shell = (status: 200 | 404, icon: string) => {
  const nonce = createNonce()
  return new Response(
    `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/png" href="${icon}"><style id="hono-css" nonce="${nonce}"></style><script src="/viewer.js" defer></script></head><body></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': pagePolicy(nonce),
      },
    },
  )
}

/** CSV の受け口は持たず、未登録の要求もネットワークへ転送しない。icon はタブのアイコン（data: の URL） */
export const createOnFetch = (script: string, paths: readonly string[], icon: string) => {
  const pages = new Set(paths)
  const app = new Hono()
    .use('*', async (c, next) => {
      await next()
      for (const [name, value] of Object.entries(COMMON_HEADERS)) c.res.headers.set(name, value)
    })
    .get('/viewer.js', () => new Response(script, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }))
    .get('*', (c) => {
      if (!c.req.header('accept')?.includes('text/html')) return c.notFound()
      return shell(pages.has(c.req.path) ? 200 : 404, icon)
    })
    .all('*', (c) => c.text('Forbidden', 403))
  return handle(app, {})
}
