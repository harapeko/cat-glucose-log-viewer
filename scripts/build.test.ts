import { afterAll, beforeAll, describe, expect, it } from 'bun:test'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { renderFirstPage } from '../src/first-page/firstPage'
import { CONTENT_SECURITY_POLICY } from '../src/shared/http/csp'
import { ja } from '../src/shared/i18n/ja'
import { build } from './build'

describe('build（サイトを作る）', () => {
  let outdir = ''
  beforeAll(async () => {
    outdir = await mkdtemp(join(tmpdir(), 'cat-glucose-log-viewer-build-'))
    await build(outdir)
  })
  afterAll(() => rm(outdir, { recursive: true, force: true }))

  it('置くのは最初のページ・CSV の手順・記録の見方の3記事・その画像・登録のスクリプト・Service Worker・robots.txt・サイトマップと、ヘッダーと扉の設定だけ', async () => {
    const entries = await readdir(outdir, { recursive: true, withFileTypes: true })
    const files = entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))
    expect(files.map((file) => file.slice(outdir.length + 1)).toSorted()).toEqual([
      '_headers',
      '_redirects',
      'care/daily/glucose/curve.html',
      'care/daily/glucose/libre.html',
      'care/vet/visit-info/glucose.html',
      'images/curve.png',
      'images/download.png',
      'images/glucose.png',
      'images/icon.png',
      'images/libre.png',
      'images/site.png',
      'import/download.html',
      'index.html',
      'register.js',
      'robots.txt',
      'sitemap.xml',
      'sw.js',
    ])
  })

  it('ヘッダーの設定（_headers）は、どの URL にも CSP を付ける', async () => {
    expect(await Bun.file(join(outdir, '_headers')).text()).toBe(
      `/*\n  Content-Security-Policy: ${CONTENT_SECURITY_POLICY}\n  Referrer-Policy: no-referrer\n  X-Content-Type-Options: nosniff\n`,
    )
  })

  it('扉の設定（_redirects）は、ないファイルを探しに来た相手だけを「迷子の子猫」へ飛ばす', async () => {
    const lines = (await Bun.file(join(outdir, '_redirects')).text()).trimEnd().split('\n')
    expect(lines).toContain('/login* https://maigo-no-koneko.harapeko.dev/ura 302')
    expect(lines.filter((line) => !line.endsWith(' https://maigo-no-koneko.harapeko.dev/ura 302'))).toEqual([])
    // 全部の URL を飛ばす行があると、サイトが開かなくなる
    expect(lines.filter((line) => line.startsWith('/* ') || line.startsWith('/ '))).toEqual([])
  })

  it('サイトマップには、検索に出す最初のページ・CSV の手順・3記事だけを書く。robots.txt はその場所を伝える', async () => {
    const sitemap = await Bun.file(join(outdir, 'sitemap.xml')).text()
    expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc)).toEqual([
      'https://cat-glucose-log-viewer.harapeko.dev/',
      'https://cat-glucose-log-viewer.harapeko.dev/import/download',
      'https://cat-glucose-log-viewer.harapeko.dev/care/daily/glucose/libre',
      'https://cat-glucose-log-viewer.harapeko.dev/care/daily/glucose/curve',
      'https://cat-glucose-log-viewer.harapeko.dev/care/vet/visit-info/glucose',
    ])
    expect(await Bun.file(join(outdir, 'robots.txt')).text()).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://cat-glucose-log-viewer.harapeko.dev/sitemap.xml\n',
    )
  })

  it('最初のページは日本語の辞書から作る', async () => {
    expect(await Bun.file(join(outdir, 'index.html')).text()).toBe(await renderFirstPage(ja))
  })

  it.each(['sw.js', 'register.js'])(
    '%s は import も export もない1つのスクリプト（type: module なしで読める）',
    async (name) => {
      const { imports, exports } = new Bun.Transpiler({ loader: 'js' }).scan(await Bun.file(join(outdir, name)).text())
      expect(imports).toEqual([])
      expect(exports).toEqual([])
    },
  )
})
