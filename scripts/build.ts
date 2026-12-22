// サイトを作る。置くのは静的ファイルだけ: 最初のページ（index.html）・検索から開ける記事と CSV の手順のページ（care/…・import/download）・
// リンクを貼ったときの画像とアイコン（images/…）・
// 登録のスクリプト（register.js）・Service Worker（sw.js）・検索エンジンに渡す robots.txt とサイトマップ（sitemap.xml）。それと、置き場所（Cloudflare）への設定が2つ: それらに付けるヘッダー（_headers）と、
// ないファイルを探しに来た相手を別のサイト「迷子の子猫」へ飛ばす扉（_redirects）
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { probeRedirects } from 'maigo-no-koneko/probes'
import { createApp } from '../src/app'
import { allGuideHrefs, GUIDE_ROOT, searchArticles } from '../src/features/care-guide/navigation'
import { DOWNLOAD_PATH } from '../src/features/import/paths'
import { memoryCsvStore } from '../src/shared/store/csvStore'
import { renderDownloadPage } from '../src/first-page/downloadPage'
import { renderFirstPage } from '../src/first-page/firstPage'
import { articleImage, DOWNLOAD_IMAGE, ICON, imagePath, SITE_IMAGE } from '../src/first-page/images'
import { SITE_URL } from '../src/first-page/paths'
import { renderSearchPage } from '../src/first-page/searchPage'
import { STATIC_HEADERS } from '../src/shared/http/csp'
import { ja } from '../src/shared/i18n/ja'

const ROOT = join(import.meta.dir, '..')

/** _headers の中身。静的ファイルの全 URL が対象。 */
export const HEADERS_FILE = [
  '/*',
  ...Object.entries(STATIC_HEADERS).map(([name, value]) => `  ${name}: ${value}`),
  '',
].join('\n')

/** 最初のページのほかに、検索に出すページ（CSV の手順と、記録の見方の3記事）。ほかの URL は、最初のページと同じ中身になる */
const searchPages = () => [
  { href: DOWNLOAD_PATH, image: DOWNLOAD_IMAGE, render: () => renderDownloadPage(ja) },
  ...searchArticles().map((place) => ({
    href: place.href,
    image: articleImage(place.article),
    render: () => renderSearchPage(ja, place),
  })),
]

export const SITEMAP_FILE = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...['/', ...searchPages().map(({ href }) => href)].map(
    (href) => `  <url><loc>${new URL(href, SITE_URL).href}</loc></url>`,
  ),
  '</urlset>',
  '',
].join('\n')

/** どのロボットにも全部を許す。ないと、この URL にも最初のページ（HTML）が返る */
export const ROBOTS_FILE = `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', SITE_URL).href}\n`

// 外枠の HTTP ステータスも画面と合わせる。URL を二重管理せず、実際のルートと目次から作る。
const pagePaths = () => {
  const app = createApp({ store: memoryCsvStore() })
  const paths = app.routes.filter((r) => r.method === 'GET' && r.path !== `${GUIDE_ROOT}/*`).map((r) => r.path)
  return [...paths, ...allGuideHrefs()]
}

// 中身を読んで渡す。ファイルのままコピーすると、元の画像にも書き換えの知らせが出て、開発サーバーが作り直し続ける
const readImage = (name: string) => Bun.file(join(ROOT, `src/first-page/images/${name}.png`)).bytes()

/** outdir を消して作り直す */
export const build = async (outdir: string): Promise<void> => {
  await rm(outdir, { recursive: true, force: true })
  // 表示用 JS は Service Worker から配る。公開ディレクトリには別のコピーを置かない。
  const viewer = await Bun.build({
    entrypoints: [join(ROOT, 'src/page/viewer.ts')],
    target: 'browser',
    minify: true,
  })
  const [script] = viewer.outputs
  if (!script || viewer.outputs.length !== 1) throw new Error('表示用スクリプトを1つにまとめられませんでした')
  await Bun.build({
    define: {
      VIEWER_SOURCE: JSON.stringify(await script.text()),
      PAGE_PATHS: JSON.stringify(pagePaths()),
      ICON_URL: JSON.stringify(`data:image/png;base64,${(await readImage(ICON.name)).toBase64()}`),
    },
    entrypoints: [join(ROOT, 'src/sw/sw.ts'), join(ROOT, 'src/first-page/register.ts')],
    outdir,
    target: 'browser',
    minify: true,
    // 入口のファイル名のまま、outdir の直下に置く（sw.js・register.js）
    naming: '[name].[ext]',
  })
  // 最初のページの文言は日本語の辞書から作る（画面の辞書を選ぶのは createApp）
  await Bun.write(join(outdir, 'index.html'), await renderFirstPage(ja))
  // 置き場所は、.html を付けない URL にこのファイルを返す
  for (const { href, render } of searchPages()) await Bun.write(join(outdir, `${href}.html`), await render())
  for (const name of new Set([SITE_IMAGE, ICON, ...searchPages().map(({ image }) => image)].map((image) => image.name)))
    await Bun.write(join(outdir, imagePath(name)), await readImage(name))
  await Bun.write(join(outdir, 'robots.txt'), ROBOTS_FILE)
  await Bun.write(join(outdir, 'sitemap.xml'), SITEMAP_FILE)
  await Bun.write(join(outdir, '_headers'), HEADERS_FILE)
  // 扉はページやファイルより先に効く。このサイトの URL とぶつかるときは、probeRedirects がビルドを止める
  const files = await Array.fromAsync(new Bun.Glob('**').scan(outdir))
  await Bun.write(join(outdir, '_redirects'), probeRedirects([...pagePaths(), ...files.map((file) => `/${file}`)]))
}

if (import.meta.main) await build(join(ROOT, 'dist'))
