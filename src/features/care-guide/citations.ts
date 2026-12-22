import { HYPOGLYCEMIA_SIGNS } from '../../content/care-guide/signs'
import { SOURCES } from '../../content/care-guide/sources'
import type { Article, Fact, Line, Ref, Source } from './model'

/** 画面に出す出典の1件。番号は、そのページで最初に出てきた順につける */
export type Citation = { ref: Ref; number: number; source: Source; part: { label: string; url: string } }

/** 1文が引いている出典（出典の要らない案内なら空） */
export const refsOf = (line: Line): readonly Ref[] => (typeof line === 'string' ? [] : line.refs)

/** 記事の先頭に出す、すぐに連絡する様子。緊急時の記事は、別の注意書きを出すので付けない */
export const signsOf = (article: Article): Fact | undefined => (article.emergency ? undefined : HYPOGLYCEMIA_SIGNS)

/** 記事に出てくる出典を、画面に出る順（先頭の文 → 結論 → 表 → 知っておくこと → 注意すること）で並べる */
export const articleRefs = (article: Article): Ref[] => [
  ...(signsOf(article)?.refs ?? []),
  ...refsOf(article.conclusion),
  ...(article.table?.refs ?? []),
  ...article.know.flatMap(refsOf),
  ...(article.care ?? []).flatMap(refsOf),
]

const lookup = (ref: Ref) => {
  const [id = '', partKey = ''] = ref.split(':')
  const source: Source | undefined = (SOURCES as Record<string, Source>)[id]
  const part = source?.parts[partKey]
  if (!source || !part) throw new Error(`出典が見つかりません: ${ref}`)
  return { source, part }
}

/** 出典に、重なりを除いて出てきた順の番号をつける */
export const numberCitations = (refs: readonly Ref[]): Citation[] =>
  [...new Set(refs)].map((ref, i) => ({ ref, number: i + 1, ...lookup(ref) }))

/** 番号つきの出典のうち、渡した出典の番号（文のあとに [1][2] と出す） */
export const numbersFor = (refs: readonly Ref[], citations: readonly Citation[]): number[] =>
  citations.filter((c) => refs.includes(c.ref)).map((c) => c.number)

/** 引いている資料の一覧（重なりなし。資料ごとの発行時期・訂正情報を出すため） */
export const sourcesOf = (citations: readonly Citation[]): Source[] => [...new Set(citations.map((c) => c.source))]
