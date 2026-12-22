import { describe, expect, it } from 'bun:test'
import { createApp } from '../../app'
import { memoryCsvStore } from '../../shared/store/csvStore'
import { allGuideHrefs, emergencyArticles, neighbors, relatedLink, requireLink, resolve } from './navigation'

const get = async (path: string) => {
  const res = await createApp({ store: memoryCsvStore() }).request(path)
  return { res, html: await res.text() }
}

describe('ケアガイドの道すじ', () => {
  it('slug からページを探し、ないものは null', () => {
    expect(resolve('')?.kind).toBe('top')
    expect(resolve('daily/insulin/before')?.kind).toBe('article')
    for (const path of ['nope', 'daily/nope', 'daily/insulin/nope', 'daily/insulin/before/extra', 'vet/my-cat'])
      expect(resolve(path)).toBeNull()
  })

  it('記事に書いた関連ページは、どれも実在する。低血糖のページの slug は変えない（ダッシュボードからリンクする）', () => {
    for (const href of allGuideHrefs()) {
      const node = resolve(href.slice('/care'.length))
      if (node?.kind === 'article')
        for (const slug of node.article.related) expect(relatedLink(slug), slug).not.toBeNull()
    }
    expect(requireLink('daily/emergency/hypoglycemia').href).toBe('/care/daily/emergency/hypoglycemia')
    expect(() => requireLink('vet/my-cat')).toThrow()
  })

  it('緊急時の記事はトップから直接たどれ、前後のページは目次の順でつながる', () => {
    expect(emergencyArticles().length).toBeGreaterThan(0)
    const first = allGuideHrefs().find((h) => resolve(h.slice(5))?.kind === 'article') ?? ''
    expect(neighbors(first).prev).toBeNull()
    expect(neighbors(first).next).not.toBeNull()
  })
})

describe('ケアガイドの画面', () => {
  it('CSV を読み込んでいなくても、すべてのページを開ける。style 属性を使わない', async () => {
    for (const href of allGuideHrefs()) {
      const { res, html } = await get(href)
      expect(res.status, href).toBe(200)
      expect(html, href).not.toContain(' style=')
    }
  })

  it('トップに緊急時の入口と3つのカテゴリを出す。ナビの「ケアガイド」を選んでいることを示す', async () => {
    const { html } = await get('/care')
    expect(html).toContain('<title>ケアガイド | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('緊急時の対応')
    for (const title of ['毎日のお世話', '通院・獣医師との相談', '糖尿病を学ぶ']) expect(html).toContain(title)
    expect(html).toMatch(/<a href="\/care" class="[^"]+" aria-current="page"><svg .+?<\/svg>ケアガイド<\/a>/)
  })

  it('記事には結論・出典の番号と一覧・照らし合わせた日・注意書きを出す', async () => {
    const { html } = await get('/care/daily/insulin/before')
    expect(html).toContain('<title>注射前の確認 | ケアガイド | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>')
    expect(html).toContain('>結論</h2>')
    expect(html).toMatch(/<a href="#cite-1" aria-label="出典1">\[1\]<\/a>/)
    expect(html).toContain('<li id="cite-1">')
    expect(html).toContain('このガイドの内容を資料と照らし合わせた日: 2026年12月19日')
    expect(html).toContain('それぞれの猫の治療（インスリンの量・回数・打つかどうか）は、主治医の指示に従ってください。')
  })

  it('記事の先頭に、すぐに連絡する様子を出す。緊急時のページには、読み終えるのを待たずに連絡する文を出す', async () => {
    const signs = 'けいれんするなどの様子があれば、すぐに動物病院に連絡してください。'
    const notice = '様子がおかしいときは、このページを読み終えるのを待たずに、動物病院に連絡してください。'
    const insulin = (await get('/care/daily/insulin/before')).html
    expect(insulin).toContain(signs)
    expect(insulin).not.toContain(notice)
    const emergency = (await get('/care/daily/emergency/hypoglycemia')).html
    expect(emergency).toContain(notice)
    expect(emergency).not.toContain(signs)
  })

  it('ないページは 404。外のサイトへのリンクは別のタブで開く', async () => {
    expect((await get('/care/nope')).res.status).toBe(404)
    expect((await get('/care/daily/insulin/before')).html).toContain('target="_blank" rel="noopener noreferrer"')
  })
})

describe('参考資料と用語集', () => {
  it('出典ごとに書誌・発行・訂正情報・原文を出し、iCatCare 2025 には使用条件（CC BY-NC 4.0）と変えたことを書く', async () => {
    const { html } = await get('/care/learn/references')
    expect(html).toContain(
      '<title>参考資料・用語集 | ケアガイド | ねこ血糖ログビューア（cat-glucose-log-viewer）</title>',
    )
    expect(html).toContain('AAHA 2026')
    expect(html).toContain('iCatCare 2025')
    expect(html).toMatch(/href="https:\/\/creativecommons.org\/licenses\/by-nc\/4.0\/deed.ja"[^>]*>CC BY-NC 4.0/)
    expect(html).toContain('日本語で短くまとめ直して使っています。原文をそのまま訳したものではありません。')
    expect(html).toContain('内容は、出典をご自身でお確かめください。')
    expect(html).toContain('このガイドの内容を資料と照らし合わせた日: 2026年12月19日')
  })

  it('用語集を出し、出典のある説明には番号を付ける', async () => {
    const { html } = await get('/care/learn/references')
    expect(html).toContain('>用語集</h2>')
    expect(html).toContain('<dt>mg/dL</dt>')
    expect(html).toMatch(/aria-label="出典1">\[1\]<\/a>/)
  })
})
