import { Hono } from 'hono'
import type { Child } from 'hono/jsx'
import { jsxRenderer } from 'hono/jsx-renderer'
import type { AppEnv } from '../shared/http/env'
import type { Dictionary } from '../shared/i18n/dictionary'
import { ja } from '../shared/i18n/ja'

/** 部品を、辞書を使える形（c.render の中）で描き、HTML の文字列にする（テスト用。外枠と CSS の <style> は付けない） */
export const renderPart = async (node: Child, dictionary: Dictionary = ja): Promise<string> => {
  const app = new Hono<AppEnv>()
    .use('*', async (c, next) => {
      c.set('dictionary', dictionary)
      await next()
    })
    .use(
      '*',
      jsxRenderer(({ children }) => <>{children}</>, { docType: false }),
    )
    .get('/', (c) => c.render(<>{node}</>))
  return (await app.request('/')).text()
}
