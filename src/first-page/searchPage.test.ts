import { describe, expect, it } from 'bun:test'
import { createApp } from '../app'
import type { Article, Line } from '../features/care-guide/model'
import { allArticles, type ArticlePlace, searchArticles } from '../features/care-guide/navigation'
import { ja } from '../shared/i18n/ja'
import { memoryCsvStore } from '../shared/store/csvStore'
import { structuredData } from '../testing/structuredData'
import { renderSearchPage } from './searchPage'

const HREFS = ['/care/daily/glucose/libre', '/care/daily/glucose/curve', '/care/vet/visit-info/glucose']
const SITE = 'https://cat-glucose-log-viewer.harapeko.dev'
const SIGNS = 'ぐったりする、ふらつく、震える、けいれんするなどの様子があれば、すぐに動物病院に連絡してください。'

const textOf = (line: Line) => (typeof line === 'string' ? line : line.text)
/** 記事に書いてある文と、表の文字のすべて */
const textsOf = ({ conclusion, know, care = [], askVet = [], unverified = [], table }: Article): string[] => [
  ...[conclusion, ...know, ...care, ...askVet, ...unverified].map(textOf),
  ...(table ? [table.caption, ...table.head, ...table.rows.flat()] : []),
]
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

// 検索に出していない記事も、同じ仕組みで描ける。出す記事を増やしたときに、文や表が落ちないようにする
describe('どの記事も検索用のページにできる', () => {
  it.each(allArticles().map((p) => [p.href, p] as const))(
    '%s は、画面と同じ文と表を落とさずに載せ、受診を遅らせない文を結論より前に出す',
    async (href, found) => {
      const { article } = found
      const html = await renderSearchPage(ja, found)
      const screen = await (await createApp({ store: memoryCsvStore() }).request(href)).text()
      const opening = article.emergency ? ja.careGuide.emergencyNotice : SIGNS
      for (const page of [html, screen]) {
        for (const text of [opening, ...textsOf(article)]) expect(page).toContain(text)
        expect(page.indexOf(opening)).toBeLessThan(page.indexOf('結論</h2>'))
      }
    },
  )

  it('表は、見出しに出典の番号を付け、行と列のまま描く', async () => {
    const found = allArticles().find((p) => p.href === '/care/learn/management/goals')
    if (!found) throw new Error('表のある記事がありません')
    const html = await renderSearchPage(ja, found)
    expect(html).toMatch(
      /<table border="1"><caption>インスリン治療中の猫の血糖の目安（AAHA 2026）<sup><a href="#cite-\d+"/,
    )
    expect(html).toContain('<th scope="col">指標</th><th scope="col">目安</th>')
    expect(html).toContain('<tr><td>明らかな低血糖</td><td>60 mg/dL 未満</td></tr>')
  })
})
