// 辞書の形: CSV を読み込む画面
import type { LibreProblem } from '../../libre/export'

/** CSV を読み込む画面 */
export type ImportCsvWords = {
  title: string
  /** CSV を選ぶ所の文（使う人が決めた文言） */
  lead: string
  /** ファイルを選ぶ欄の名前と、読み込むボタン */
  file: string
  submit: string
  /** ほかのページからこの画面へのリンク */
  link: string
  /** ファイルを選ばずに送ったとき */
  noFile: string
  /** 読めなかったときの前置きと、読めない理由。出しきれない分は more で数だけ書く */
  failed: string
  problem: (problem: LibreProblem) => string
  more: (n: number) => string
  /** 置き換える前の確認。before・after は生成者の名前か、最後の日（YYYY-MM-DD。記録がなければ undefined） */
  confirmTitle: string
  confirmLead: string
  differentOwner: (before: string, after: string) => string
  older: (before: string, after: string | undefined) => string
  replace: string
  cancel: string
  /** 「全部消す」のボタンと、その説明（説明は使う人が決めた文言） */
  clear: string
  clearHint: string
  /** 再読み込みやタブを閉じたときに、記録の表示が消えることの説明 */
  storageNote: string
  /** LibreView から CSV をダウンロードする手順。図の中の言葉は figure */
  download: {
    title: string
    login: { link: string; after: string }
    open: string
    save: string
    note: string
    figure: { login: string; download: string; notRobot: string; save: string }
  }
}
