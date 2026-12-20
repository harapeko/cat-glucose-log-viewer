// ケアガイドの文章の形。文章のデータは src/content/care-guide/ に置き（MIT の対象外）、形と描く仕組みはここに置く。
// 医学的な内容は Fact にして、出典（refs）を必ず付ける。出典のない数値は検査（content.test.ts）で止まる。

/** 出典への参照。`資料:部分` の形（例: 'aaha:s7' = AAHA 2026 の第7章）。実在する部分かは検査で確かめる */
export type Ref = `${string}:${string}`

/** 出典つきの1文 */
export type Fact = { text: string; refs: readonly Ref[] }

/** 文。出典が要らない案内（例: 「獣医師に確認する」）は文字列のままでよい */
export type Line = string | Fact

/** 出典つきの1文を短く書くための関数。例: f('…です。', 'aaha:s7') */
export const f = (text: string, ...refs: Ref[]): Fact => ({ text, refs })

export type Table = {
  caption: string
  head: readonly string[]
  rows: readonly (readonly string[])[]
  refs: readonly Ref[]
}

type CategoryId = 'daily' | 'vet' | 'learn'

/** 1テーマ = 1ページ。基本の構成は「結論 → 知っておくこと → 注意すること → 獣医師に確認すること → 出典」 */
export type Article = {
  /** URL の一部（例: 'insulin/before'） */
  slug: string
  title: string
  /** 受診を遅らせないため、記事の先頭に出す文 */
  signs?: Line
  conclusion: Line
  know: readonly Line[]
  care?: readonly Line[]
  table?: Table
  askVet?: readonly string[]
  /** 資料で確認できず、書かなかったこと（未確認として表示する） */
  unverified?: readonly string[]
  /** 関連ページの slug（カテゴリから書く。例: 'daily/emergency/hypoglycemia'）。どのページにも1つ以上 */
  related: readonly string[]
  /** 緊急時のページ（トップから直接たどれるようにし、目立たせる） */
  emergency?: boolean
  /** 検索から開ける静的なページ（src/first-page/searchPage.tsx）も作る。作る記事を増やすときは、使う人に確かめる */
  onSearchPage?: true
  /** このサイトの別の画面へのリンク（例: 投与と食事の記録） */
  links?: readonly { href: string; label: string }[]
}

/**
 * カテゴリの中の話題（例: インスリン注射）。下に記事を持つ。
 * special があるものは記事ではなく専用の画面（参考資料と用語集）を出す。
 */
export type Topic = {
  slug: string
  title: string
  summary: string
  articles: readonly Article[]
  special?: 'references'
}

export type Category = { id: CategoryId; title: string; summary: string; topics: readonly Topic[] }

/** 資料の章など。URL は実際に開いて確かめたもの */
type SourcePart = { label: string; url: string }

/** ケアガイドの出典。資料の発行時期と訂正情報を持つ（照らし合わせた日は全体で1つ。sources.ts の CHECKED_ON） */
export type Source = {
  title: string
  short: string
  /** 著者・誌名など */
  citation: string
  /** 資料の発行時期（ページの更新日ではない） */
  published: string
  /** ページに表示されている更新日。表示がなければその旨 */
  updated: string
  corrigendum: string
  url: string
  /** 本文をどこまで読めたかなどの断り書き */
  note?: string
  /** 資料の使用条件（クリエイティブ・コモンズなど）。名前とリンク、変えたこと */
  license?: { name: string; url: string; changes: string }
  parts: Record<string, SourcePart>
}

/** 用語集の1語 */
export type GlossaryEntry = { term: string; description: Line }
