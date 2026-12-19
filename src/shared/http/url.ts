import type { Context } from 'hono'

/** 今のURLのクエリを一部だけ差し替えたリンク先を作る */
export const hrefWith = (c: Context, params: Record<string, string | number>): string => {
  const url = new URL(c.req.url)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value))
  return `${url.pathname}${url.search}`
}
