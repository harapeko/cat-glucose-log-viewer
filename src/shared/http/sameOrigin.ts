import type { MiddlewareHandler } from 'hono'
import type { AppEnv } from './env'

/** 読むだけの要求。これ以外（フォームの POST など）は、記録を残したり消したりする */
const SAFE_METHODS = new Set(['GET', 'HEAD'])

/**
 * ほかのサイトのページから送られたフォームを受けない（403）。
 * ブラウザ内で作った Request に Origin がないときは、呼び出し元ページ自身の origin を使う。
 */
export const sameOriginForms: MiddlewareHandler<AppEnv> = async (c, next) => {
  const origin = c.req.header('origin') ?? c.env?.pageOrigin
  if (!SAFE_METHODS.has(c.req.method) && origin !== new URL(c.req.url).origin) {
    return c.text('Forbidden', 403)
  }
  await next()
}
