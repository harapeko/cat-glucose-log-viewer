import { afterAll, beforeAll, describe, expect, it } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { CONTENT_SECURITY_POLICY } from '../src/shared/http/csp'
import { serveFile } from './dev'

describe('serveFile（開発サーバーの返し方）', () => {
  let outdir = ''
  beforeAll(async () => {
    outdir = await mkdtemp(join(tmpdir(), 'cat-glucose-log-viewer-dev-'))
    await Bun.write(join(outdir, 'index.html'), '<p>first</p>')
    await Bun.write(join(outdir, 'sw.js'), 'self')
    await Bun.write(join(outdir, 'care/daily/libre.html'), '<p>article</p>')
  })
  afterAll(() => rm(outdir, { recursive: true, force: true }))

  it('あるファイルはそのまま返し、ブラウザに残させない。CSP は _headers と同じものを付ける', async () => {
    const res = await serveFile(outdir, '/sw.js')
    expect(await res.text()).toBe('self')
    expect(res.headers.get('content-type')).toStartWith('text/javascript')
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(res.headers.get('content-security-policy')).toBe(CONTENT_SECURITY_POLICY)
    expect(res.headers.get('referrer-policy')).toBe('no-referrer')
    expect(res.headers.get('x-content-type-options')).toBe('nosniff')
  })

  it('.html を付けない URL に、そのページのファイルを返す（Cloudflare と同じ）', async () => {
    const res = await serveFile(outdir, '/care/daily/libre')
    expect(await res.text()).toBe('<p>article</p>')
    expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8')
    expect(res.headers.get('content-security-policy')).toBe(CONTENT_SECURITY_POLICY)
  })

  it.each(['/', '/care/daily', '/daily/2026-11-05', '/no-such-file.js'])(
    '%s には最初のページを返す',
    async (pathname) => {
      const res = await serveFile(outdir, pathname)
      expect(await res.text()).toBe('<p>first</p>')
      expect(res.headers.get('content-type')).toBe('text/html; charset=utf-8')
      expect(res.headers.get('cache-control')).toBe('no-store')
      expect(res.headers.get('content-security-policy')).toBe(CONTENT_SECURITY_POLICY)
      expect(res.headers.get('referrer-policy')).toBe('no-referrer')
      expect(res.headers.get('x-content-type-options')).toBe('nosniff')
    },
  )
})
