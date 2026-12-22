import { describe, expect, it } from 'bun:test'
import { CARE_GUIDE } from '../../content/care-guide'
import { GLOSSARY } from '../../content/care-guide/glossary'
import { HYPOGLYCEMIA_SIGNS } from '../../content/care-guide/signs'
import { CHECKED_ON, SOURCES } from '../../content/care-guide/sources'
import type { Article, Line, Ref, Source } from './model'

// ケアガイドの文章の検査。「出典のない数値を書かない」「確かめられない資料を出典にしない」を機械で守る

const articles: Article[] = CARE_GUIDE.flatMap((c) => c.topics.flatMap((t) => t.articles))
const sources = SOURCES as Record<string, Source>
const linesOf = (a: Article): Line[] => [a.conclusion, ...a.know, ...(a.care ?? [])]
const textOf = (line: Line) => (typeof line === 'string' ? line : line.text)
const refsOf = (a: Article): Ref[] => [
  ...linesOf(a).flatMap((line) => (typeof line === 'string' ? [] : line.refs)),
  ...(a.table?.refs ?? []),
]

/** 全角の数字や記号を半角にそろえる（「１目盛＝１単位」も見逃さないため） */
const normalize = (text: string) => text.normalize('NFKC')
const UNITS = [
  'mg/dL',
  '%',
  '単位',
  'kg',
  'g',
  '日',
  '週',
  'か月',
  'ヶ月',
  '時間',
  '分',
  '秒',
  'mL',
  'mm',
  '歳',
  '匹',
  '回',
  '目盛',
  'G',
]
/** 「1日の量」「1回の量」「1匹ごと」「「1目盛」は」のように、数えるための 1 は数値の主張ではない */
const COUNTERS = new Set(['回', '日', '匹', '目盛'])
const NUMBER_WITH_UNIT = new RegExp(
  String.raw`(\d+(?:\.\d+)?)\s*(${UNITS.map((u) => u.replace('/', '\\/')).join('|')})`,
  'g',
)

/** 医学的な数値（単位つきの数字）があるか。出典なしの文に出てきたら止める */
const hasMedicalNumber = (text: string): boolean =>
  [...normalize(text).matchAll(NUMBER_WITH_UNIT)].some(([, num, unit]) => !(num === '1' && COUNTERS.has(unit ?? '')))

/** 目盛りの数と単位の数を等しいと決めつける書き方か（1目盛りが何単位かは注射器によって違う） */
const saysScaleEqualsUnit = (text: string): boolean => {
  const t = normalize(text)
  return /\d\s*目盛り?\s*(?:[=はがで]|イコール)\s*\d+\s*単位/.test(t) || /\d\s*単位\s*[=はが]\s*\d+\s*目盛/.test(t)
}

/** 出典を付けない文（獣医師に確認すること・未確認のこと・話題の説明・出典なしの行） */
const plainTexts = (): string[] => [
  ...articles.flatMap((a) => [
    ...linesOf(a).filter((l): l is string => typeof l === 'string'),
    ...(a.askVet ?? []),
    ...(a.unverified ?? []),
  ]),
  ...GLOSSARY.map((g) => g.description).filter((d): d is string => typeof d === 'string'),
  ...CARE_GUIDE.flatMap((c) => [c.summary, ...c.topics.map((t) => t.summary)]),
]

/** ガイドに出てくる文をすべて（出典の有無によらない） */
const allTexts = (): string[] => [
  HYPOGLYCEMIA_SIGNS.text,
  ...articles.flatMap((a) => [
    a.title,
    ...linesOf(a).map(textOf),
    ...(a.askVet ?? []),
    ...(a.unverified ?? []),
    ...(a.table ? [a.table.caption, ...a.table.head, ...a.table.rows.flat()] : []),
  ]),
  ...GLOSSARY.flatMap((g) => [g.term, textOf(g.description)]),
  ...CARE_GUIDE.flatMap((c) => [c.title, c.summary, ...c.topics.flatMap((t) => [t.title, t.summary])]),
]

describe('ケアガイドの文章', () => {
  it('出典はすべて、内容を確かめた資料（AAHA 2026・iCatCare 2025）の実在する部分を指している', () => {
    expect(Object.keys(sources)).toEqual(['aaha', 'icc'])
    const allRefs = [
      ...HYPOGLYCEMIA_SIGNS.refs,
      ...articles.flatMap(refsOf),
      ...GLOSSARY.flatMap((g) => (typeof g.description === 'string' ? [] : g.description.refs)),
    ]
    for (const ref of allRefs) {
      const [id = '', part = ''] = ref.split(':')
      expect(Object.keys(sources[id]?.parts ?? {}), ref).toContain(part)
    }
  })

  it('記事はどれも出典と関連ページを1つ以上持つ', () => {
    for (const article of articles) {
      expect(refsOf(article).length, article.title).toBeGreaterThan(0)
      expect(article.related.length, article.title).toBeGreaterThan(0)
    }
  })

  it('出典のない文・用語の説明・確認事項に、単位つきの数値を書いていない', () => {
    expect(plainTexts().filter(hasMedicalNumber)).toEqual([])
  })

  it.each(['１０日', '５％', '30秒', '1日2回', '29G', '3 mm', '0.5 単位', '1単位'])(
    '数値「%s」を見つけられる',
    (text) => {
      expect(hasMedicalNumber(text)).toBe(true)
    },
  )

  it.each(['1日の量', '1回の量は何単位か', '1匹ごと', '「1目盛」は何単位', 'U-100 か U-300 か'])(
    '数えるための 1 や濃度の表示「%s」は数値として扱わない',
    (text) => {
      expect(hasMedicalNumber(text)).toBe(false)
    },
  )

  it('投与量の数字（始める量・多くの猫の量）を書いていない', () => {
    const doses = allTexts().filter((t) =>
      /1回\s*\d+(?:\.\d+)?\s*単位|\d+(?:〜\d+)?単位を|\d+\s*単位未満/.test(normalize(t)),
    )
    expect(doses).toEqual([])
  })

  it('表には出典がある', () => {
    for (const a of articles.filter((x) => x.table)) expect(a.table?.refs.length, a.title).toBeGreaterThan(0)
  })

  it('インスリンの作用の表は iCatCare の表3 をもとにし、そのことと使用条件を見出しに書く', () => {
    const table = articles.find((a) => a.slug === 'insulin-action')?.table
    expect(table?.refs).toEqual(['icc:t3'])
    expect(table?.caption).toContain('iCatCare 2025 の表3')
    expect(table?.caption).toContain('CC BY-NC 4.0')
    expect(SOURCES.icc.license.changes).toContain('表3')
  })

  it('AAHA の表7.1 の時間の値を載せず、訂正があることを出典に書く', () => {
    const times = ['5〜6 時間', '11〜12 時間', '5〜7 時間', '8〜24 時間', '2〜8 時間', '8〜14 時間', '10.35', '14.5']
    expect(allTexts().filter((t) => times.some((time) => t.includes(time)))).toEqual([])
    expect(SOURCES.aaha.corrigendum).toContain('5〜6 時間・11〜12 時間に訂正')
  })

  it('「1目盛＝1単位」と決めつける文がない（表・用語集・確認事項も含む）', () => {
    expect(allTexts().filter(saysScaleEqualsUnit)).toEqual([])
  })

  it('この子の治療情報（登録した内容）を前提にした文がない', () => {
    expect(allTexts().filter((t) => /治療情報|登録|この子の場合/.test(t))).toEqual([])
  })

  it('同じ話題の中で slug が重ならない', () => {
    for (const topic of CARE_GUIDE.flatMap((c) => c.topics)) {
      const slugs = topic.articles.map((a) => a.slug)
      expect(new Set(slugs).size, topic.title).toBe(slugs.length)
    }
  })

  it('出典の URL は https', () => {
    for (const source of Object.values(sources)) {
      for (const url of [source.url, ...Object.values(source.parts).map((p) => p.url)])
        expect(url).toMatch(/^https:\/\//)
    }
  })

  it('照らし合わせた日は YYYY-MM-DD で書く', () => {
    expect(CHECKED_ON).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
