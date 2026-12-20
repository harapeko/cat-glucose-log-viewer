// 辞書の形: ケアガイドの画面の言葉（文章そのものは src/content/care-guide/ にあり、日本語だけ）

export type CareGuideWords = {
  title: string
  subtitle: string
  /** ページの title（ページの名前とケアガイド） */
  pageTitle: (page: string) => string
  /** 検索から開ける記事のページの題。サイトの名前の前に付く */
  searchTitle: (page: string) => string
  /** トップの緊急時の入口 */
  emergencyTitle: string
  emergencyLead: string
  /** 話題のページの記事の一覧 */
  topicPages: string
  /** 記事の見出し */
  conclusion: string
  know: string
  care: string
  askVet: string
  unverified: string
  appLinks: string
  related: string
  sources: string
  /** 出典の番号の読み上げ用の名前 */
  citation: (n: number) => string
  /** 資料ごとの発行・更新日・訂正・照らし合わせた日。checkedOn は日付を書いたものを受け取る */
  published: (published: string, updated: string) => string
  corrigendum: (text: string) => string
  checkedOn: (date: string) => string
  /** 参考資料と用語集のページ */
  referencesIntro: string
  sourceLabels: {
    citation: string
    published: string
    updated: string
    corrigendum: string
    original: string
    license: string
    changes: string
  }
  glossary: string
  /** パンくずと前後のページ */
  breadcrumbs: string
  prevNext: string
  prev: string
  next: string
  /** すべてのページの下と、緊急時のページの先頭の注意書き */
  generalNotice: string
  emergencyNotice: string
}
