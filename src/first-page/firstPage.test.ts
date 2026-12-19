import { describe, expect, it } from 'bun:test'
import { ja } from '../shared/i18n/ja'
import { renderFirstPage } from './firstPage'

// Hono の JSX の型は属性名のつづり間違いを見つけないので、描いた HTML の文字列で確かめる
describe('renderFirstPage（最初のページ）', () => {
  it('登録のスクリプトを / から始まる URL で読む（深い URL で開いても読める）', async () => {
    const html = await renderFirstPage(ja)
    expect(html.startsWith('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"/>')).toBe(true)
    expect(html).toContain('<title>ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('<script src="/register.js" defer=""></script></head>')
  })

  it('検索エンジンと開けないブラウザに届くよう、決めた説明・いちばん下の文・英語の一文を置く', async () => {
    const html = await renderFirstPage(ja)
    const description =
      'LibreView からダウンロードした CSV を読み込み、糖尿病の猫の血糖値の記録を個人で見返すためのビューアです。ブラウザの中だけで動き、記録の中身を外部へ送ることはありません。'
    expect(html).toContain(`<meta name="description" content="${description}"/>`)
    expect(html).toContain(
      `<body><h1>ねこ血糖ログビューア</h1><p>${description}</p><p>日内グラフ、日内パターン、週別・月別サマリ、投与と食事の記録などを見られます。</p>`,
    )
    expect(html).toContain(
      '<p>作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。</p>',
    )
    expect(html).toContain('<p lang="en">This site currently reads Japanese LibreView CSV exports only.')
    expect(await Bun.file('README.md').text()).toContain(description)
  })

  it('正式な URL は、置き場所の設定と同じドメインのトップにする', async () => {
    const html = await renderFirstPage(ja)
    const [, domain] = /"pattern": "([^"]+)"/.exec(await Bun.file('wrangler.jsonc').text()) ?? []
    expect(html).toContain(`<link rel="canonical" href="https://${domain}/"/>`)
  })

  it('開けないときの文は、隠しておく所と、JavaScript が切ってあるときの所の2か所に置く', async () => {
    const html = await renderFirstPage(ja)
    const sentence = 'このブラウザでは開けません。JavaScript を有効にするか、ほかのブラウザでお試しください。'
    expect(html).toContain(`<p id="cannot-open" hidden="">${sentence}</p>`)
    expect(html).toContain(`<noscript><p>${sentence}</p></noscript>`)
  })
})
