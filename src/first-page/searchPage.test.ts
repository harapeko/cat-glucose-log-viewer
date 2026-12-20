import { describe, expect, it } from 'bun:test'
import { createApp } from '../app'
import type { Line } from '../features/care-guide/model'
import { type ArticlePlace, searchArticles } from '../features/care-guide/navigation'
import { ja } from '../shared/i18n/ja'
import { memoryCsvStore } from '../shared/store/csvStore'
import { structuredData } from '../testing/structuredData'
import { renderSearchPage } from './searchPage'

const HREFS = ['/care/daily/glucose/libre', '/care/daily/glucose/curve', '/care/vet/visit-info/glucose']
const SITE = 'https://cat-glucose-log-viewer.harapeko.dev'
const SIGNS = 'ぐったりする、ふらつく、震える、けいれんするなどの様子があれば、すぐに動物病院に連絡してください。'

const textOf = (line: Line) => (typeof line === 'string' ? line : line.text)
const place = (href: string): ArticlePlace => {
  const found = searchArticles().find((p) => p.href === href)
  if (!found) throw new Error(`検索用のページにない記事です: ${href}`)
  return found
}
const render = (href: string) => renderSearchPage(ja, place(href))

describe('検索から開ける記事', () => {
  it('記録の見方の3記事だけにする（緊急時・注射・薬・食事などの記事は出さない）', () => {
    expect(searchArticles().map((p) => p.href)).toEqual(HREFS)
  })

  it('60 mg/dL 未満の文に、インスリンを減らす話を書かない（その記事だけを読んで治療を変えさせない）', async () => {
    const html = await render('/care/daily/glucose/curve')
    expect(html).toContain('AAHA は 60 mg/dL 未満を低血糖として扱い、')
    expect(html).toContain('この数値に合わせてインスリンの量や回数を自分で変えないでください。')
    expect(html).not.toContain('減量')
  })
})

describe.each(HREFS)('renderSearchPage（%s）', (href) => {
  it('題・説明・正式な URL と、登録のスクリプトを head に置く', async () => {
    const { article } = place(href)
    const html = await render(href)
    expect(html).toStartWith('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"/>')
    expect(html).toContain(`<title>${article.title} | 猫の糖尿病のケアガイド | ねこ血糖ログビューア</title>`)
    expect(html).toContain(`<meta name="description" content="${textOf(article.conclusion)}"/>`)
    expect(html).toContain(`<link rel="canonical" href="https://cat-glucose-log-viewer.harapeko.dev${href}"/>`)
    expect(html).toContain('<script src="/register.js" defer=""></script></head>')
  })

  it('リンクを貼ったときに、記事の題と、その記事の画像を出す', async () => {
    const { article } = place(href)
    const html = await render(href)
    expect(html).toContain('<meta property="og:type" content="article"/>')
    expect(html).toContain(`<meta property="og:title" content="${article.title} | 猫の糖尿病のケアガイド"/>`)
    expect(html).toContain(`<meta property="og:url" content="${SITE}${href}"/>`)
    expect(html).toContain(`<meta property="og:image" content="${SITE}/images/${article.slug}.png"/>`)
  })

  it('検索エンジンに、記事の題・説明・画像・作者と、サイトの中での場所を伝える', async () => {
    const { article } = place(href)
    expect(structuredData(await render(href))).toEqual([
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: textOf(article.conclusion),
        image: `${SITE}/images/${article.slug}.png`,
        author: { '@type': 'Person', name: 'harapeko', url: 'https://github.com/harapeko' },
        mainEntityOfPage: `${SITE}${href}`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'ねこ血糖ログビューア', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: article.title },
        ],
      },
    ])
  })

  it('すぐに連絡する様子を、結論より前に出す', async () => {
    const html = await render(href)
    expect(html).toContain(`<p><strong>${SIGNS}<sup><a href="#cite-1" aria-label="出典1">[1]</a></sup>`)
    expect(html.indexOf(SIGNS)).toBeLessThan(html.indexOf('<h2>結論</h2>'))
  })

  it('画面のケアガイドと同じ文を、落とさずに載せる', async () => {
    const { article } = place(href)
    const html = await render(href)
    const screen = await (await createApp({ store: memoryCsvStore() }).request(href)).text()
    const lines = [
      ...(article.signs ? [article.signs] : []),
      article.conclusion,
      ...article.know,
      ...(article.care ?? []),
      ...(article.askVet ?? []),
      ...(article.unverified ?? []),
    ]
    for (const text of lines.map(textOf)) {
      expect(html).toContain(text)
      expect(screen).toContain(text)
    }
  })

  it('出典の番号はどれも一覧の行につながり、iCatCare の使用条件と、照らし合わせた日を書く', async () => {
    const html = await render(href)
    const ids = new Set([...html.matchAll(/<li id="(cite-\d+)">/g)].map(([, id]) => id))
    const marks = [...html.matchAll(/href="#(cite-\d+)"/g)].map(([, id]) => id)
    expect(new Set(marks)).toEqual(ids)
    expect(html).toContain('使用条件: <a href="https://creativecommons.org/licenses/by-nc/4.0/deed.ja">CC BY-NC 4.0')
    expect(html).toContain('<p>このガイドの内容を資料と照らし合わせた日: 2026年12月19日</p>')
  })

  it('主治医の指示に従うことと、医療機器ではないことを書く', async () => {
    const html = await render(href)
    expect(html).toContain(`<p>${ja.careGuide.generalNotice}</p>`)
    expect(html).toContain('医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。')
  })

  it('サイトの中へのリンクは、Service Worker がなくても読めるページだけにする', async () => {
    const links = [...(await render(href)).matchAll(/<a href="(\/[^"]*)"/g)].map(([, link]) => link)
    expect(links).toEqual(['/', ...HREFS.filter((h) => h !== href)])
  })
})

it('表のある記事は、表を落としたまま公開しないようビルドを止める', () => {
  const source = place('/care/daily/glucose/curve')
  const table = { caption: '表', head: ['a'], rows: [['b']], refs: ['aaha:s13'] as const }
  expect(() => renderSearchPage(ja, { ...source, article: { ...source.article, table } })).toThrow('表のある記事')
})
