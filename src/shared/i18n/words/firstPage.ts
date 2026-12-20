// 辞書の形: 最初のページ（検索エンジンと開けないブラウザに届く。使う人が決めた文言）

export type FirstPageWords = {
  /** 検索結果に出る題。うしろにサイトの名前が付く */
  title: string
  /** README の日本語の最初の文と同じ。検索結果に出る説明にも使う */
  description: string
  /** 登録が要らないことと DEMO、読み込める CSV */
  start: string
  limits: string
  /** 見られるページの名前と内容（README の表と同じ） */
  pages: { title: string; items: readonly { name: string; text: string }[] }
  /** 検索から開ける記事へのリンクの見出し */
  articles: string
  /** リンクを貼ったときの画像の説明 */
  imageAlt: string
}
