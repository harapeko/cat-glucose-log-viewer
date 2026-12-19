import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { GuidePage, titleOf } from './GuidePage'
import { GUIDE_ROOT, resolve } from './navigation'

/** /care 以下のすべてのページ。URL の slug からページを探し、なければ 404。CSV を読み込んでいなくても読める */
export const careGuideRoute = new Hono<AppEnv>().get('/*', (c) => {
  const node = resolve(c.req.path.slice(GUIDE_ROOT.length))
  if (!node) return c.notFound()
  return c.render(<GuidePage node={node} />, { title: titleOf(node, c.var.dictionary) })
})
