import { describe, expect, it } from 'bun:test'
import { allArticles } from '../features/care-guide/navigation'
import { ja } from '../shared/i18n/ja'
import { structuredData } from '../testing/structuredData'
import { renderFirstPage } from './firstPage'

const DESCRIPTION =
  'FreeStyle リブレで測った、糖尿病の猫の血糖値の記録を、個人で見返すためのビューアです。LibreView からダウンロードした CSV を読み込むと、グラフや表で見られます。ブラウザの中だけで動き、記録の中身を外部へ送ることはありません。'

// Hono の JSX の型は属性名のつづり間違いを見つけないので、描いた HTML の文字列で確かめる
describe('renderFirstPage（最初のページ）', () => {
  it('登録のスクリプトを / から始まる URL で読む（深い URL で開いても読める）', async () => {
    const html = await renderFirstPage(ja)
    expect(html.startsWith('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"/>')).toBe(true)
    expect(html).toContain('<script src="/register.js" defer=""></script></head>')
  })

  it('検索結果に出る題と説明に、決めた文を使う', async () => {
    const html = await renderFirstPage(ja)
    expect(html).toContain('<title>糖尿病の猫のリブレの記録をグラフで見返す | ねこ血糖ログビューア</title>')
    expect(html).toContain(`<meta name="description" content="${DESCRIPTION}"/>`)
  })

  it('検索エンジンと開けないブラウザに届くよう、使いかた・公開した理由・決めた文を置く', async () => {
    const html = await renderFirstPage(ja)
    expect(html).toContain('<body><h1>ねこ血糖ログビューア</h1>')
    expect(html).toContain(`<p>${DESCRIPTION}</p><p>このサイトへの登録やログインは要りません。`)
    expect(html).toContain(
      '<h2>CSV のダウンロードのしかた</h2><ol><li><a href="https://www.libreview.com/">LibreView</a> にログインします。</li>',
    )
    expect(html).toContain('<p>表計算ソフトなどで保存し直さず、そのまま読み込んでください。</p>')
    expect(html).toContain(
      '「<a href="/import/download">LibreView から CSV をダウンロードする手順</a>」をご覧ください。</p>',
    )
    expect(html).toContain('<h2>公開した理由</h2><p>作者が使っているリブレでは、')
    expect(html).toContain(
      '<h2>商標</h2><p>FreeStyle リブレ・LibreView は Abbott の商標です。このサイトは Abbott とは関係ありません。</p>',
    )
    expect(html).toContain(
      '<p>作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。</p>',
    )
    expect(html).toContain('<p lang="en">This site currently reads Japanese LibreView CSV exports only.')
  })

  it('README と同じ説明と、同じページの一覧を載せる', async () => {
    const html = await renderFirstPage(ja)
    const readme = await Bun.file('README.md').text()
    expect(readme).toContain(DESCRIPTION)
    for (const { name, text } of ja.firstPage.pages.items) {
      expect(html).toContain(`<li>${name}: ${text}</li>`)
      expect(readme).toMatch(new RegExp(`\\| ${name} +\\| ${text} +\\|`))
    }
  })

  it('ケアガイドは、すべての記事へのリンクを話題ごとに並べ、記事の文章は載せない', async () => {
    const html = await renderFirstPage(ja)
    expect(html).toContain('<h2>ケアガイドの記事</h2><h3>毎日のお世話</h3><ul><li>インスリン注射: <a href="/care/')
    expect(html).toContain(
      '<li>血糖測定: <a href="/care/daily/glucose/libre">FreeStyle リブレ</a> / <a href="/care/daily/glucose/curve">血糖曲線の見方</a> / ',
    )
    const links = [...html.matchAll(/href="(\/care[^"]*)"/g)].map(([, link]) => link)
    expect(links).toEqual(allArticles().map(({ href }) => href))
    expect(html).not.toContain('mg/dL')
  })

  it('正式な URL は、置き場所の設定と同じドメインのトップにする', async () => {
    const html = await renderFirstPage(ja)
    const [, domain] = /"pattern": "([^"]+)"/.exec(await Bun.file('wrangler.jsonc').text()) ?? []
    expect(html).toContain(`<link rel="canonical" href="https://${domain}/"/>`)
  })

  it('SNS などにリンクを貼ったときの題・説明・画像を置く（画像の URL は https から書く）', async () => {
    const html = await renderFirstPage(ja)
    expect(html).toContain(
      [
        '<meta property="og:type" content="website"/>',
        '<meta property="og:site_name" content="ねこ血糖ログビューア"/>',
        '<meta property="og:title" content="糖尿病の猫のリブレの記録をグラフで見返す"/>',
        `<meta property="og:description" content="${DESCRIPTION}"/>`,
        '<meta property="og:url" content="https://cat-glucose-log-viewer.harapeko.dev/"/>',
        '<meta property="og:image" content="https://cat-glucose-log-viewer.harapeko.dev/images/site.png"/>',
        '<meta property="og:image:width" content="1200"/>',
        '<meta property="og:image:height" content="630"/>',
        '<meta property="og:image:alt" content="ドット絵の猫たちと、血糖値のグラフの絵"/>',
        '<meta name="twitter:card" content="summary_large_image"/>',
      ].join(''),
    )
  })

  it('検索結果に出る、サイトの名前とアイコンを伝える', async () => {
    const html = await renderFirstPage(ja)
    expect(html).toContain('<link rel="icon" type="image/png" sizes="192x192" href="/images/icon.png"/>')
    expect(structuredData(html)).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'ねこ血糖ログビューア',
        alternateName: ['cat-glucose-log-viewer', 'cat-glucose-log-viewer.harapeko.dev'],
        url: 'https://cat-glucose-log-viewer.harapeko.dev/',
      },
    ])
  })

  it('開けないときの文は、隠しておく所と、JavaScript が切ってあるときの所の2か所に置き、検索結果の抜き書きに使わせない', async () => {
    const html = await renderFirstPage(ja)
    const sentence = 'このブラウザでは開けません。JavaScript を有効にするか、ほかのブラウザでお試しください。'
    expect(html).toContain(
      `<div data-nosnippet="true"><p id="cannot-open" hidden="">${sentence}</p><noscript><p>${sentence}</p></noscript></div>`,
    )
  })
})
