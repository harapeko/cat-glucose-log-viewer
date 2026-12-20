// 辞書の形: このサイトについて（使う人が決めた文言）と、英語の一文

export type AboutSection = {
  title: string
  body: (checkedOn: string) => string | readonly string[]
  /** 最初のページ（検索エンジンに届く）にも出す */
  onFirstPage?: true
}

export type AboutWords = {
  title: string
  /** 見出しと本文（段落が2つ以上なら配列）。ケアガイドの本文は、資料を照らし合わせた日を書いたものを受け取る */
  sections: readonly AboutSection[]
  /** 外枠のいちばん下からのリンク */
  link: string
  /** トップと最初のページの英語の一文（英語のまま出す）。link の部分を issue へのリンクにする */
  english: { before: string; link: string; after: string }
}
