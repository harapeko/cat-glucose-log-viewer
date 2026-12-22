// 辞書の形: CSV を読み込む画面
import type { LibreProblem } from '../../libre/export'

/** CSV を読み込む画面 */
export type ImportCsvWords = {
  title: string
  /** CSV を選ぶ所の文（使う人が決めた文言） */
  lead: string
  /** ファイルを選ぶ欄の名前 */
  file: string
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
    /** 最後の注意。figureNote は図を出す画面だけで、asIs に続けて出す */
    asIs: string
    figureNote: string
    /** 手順のページへのリンク（リンクの文は downloadPage.title）の前とうしろ */
    more: { before: string; after: string }
    figure: { login: string; download: string; notRobot: string; save: string }
  }
  /** LibreView から CSV をダウンロードする手順のページ（検索からも開ける）。手順の文は download を使う */
  downloadPage: {
    title: string
    /** 検索結果に出る説明にも使う */
    lead: string
    device: string
    /** ダウンロードの前に確かめること（LibreView に記録があるか） */
    before: { title: string; items: readonly string[] }
    contents: { title: string; items: readonly string[] }
    after: { title: string; text: string }
    /** もとにしたアボットの資料と、確かめた日（YYYY-MM-DD） */
    sources: {
      title: string
      items: readonly { label: string; url: string }[]
      checkedOn: string
      checked: (date: string) => string
    }
  }
  /** リブレのアプリでの入力例（使う人が決めた文言）。rows は head の順に、入力するもの・入力例・このサイトでの表示 */
  examples: {
    title: string
    lead: string
    head: readonly string[]
    rows: readonly (readonly string[])[]
    notes: readonly string[]
  }
}
