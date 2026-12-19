// 画面の文言の辞書の形。画面の文言はコードに直接書かず、辞書から引く。
// 今は日本語（ja.ts）だけ。言語を足すときは、この形の辞書を1つ足す（足りない項目は型検査で分かる）。

import type { MealAmount } from '../readings/types'
import type { AboutWords } from './words/about'
import type { CareGuideWords } from './words/careGuide'
import type { DailyWords, HistoryWords } from './words/daily'
import type { DashboardWords } from './words/dashboard'
import type { DosesWords } from './words/doses'
import type { ImportCsvWords } from './words/importCsv'
import type { PatternWords, SummaryWords, TirWords } from './words/review'

export type Dictionary = {
  /** html の lang 属性に入れる言語の名前 */
  lang: string
  /** 画面に出すサイトの名前 */
  siteName: string
  /** ページの title（ページの名前とサイトの名前） */
  pageTitle: (page: string, site: string) => string
  /** 外枠の左上に出す短いサイトの名前 */
  brand: string
  /** 外枠に出す、生成者（LibreView のアカウントの名前）の記録であること */
  ownerRecords: (owner: string) => string
  /** 作り物の記録で画面を試す DEMO */
  demo: {
    /** ボタンと、その横の説明 */
    button: string
    lead: string
    /** 生成者の名前の代わりに出す文（印刷にも出す） */
    badge: string
    /** 記録を出す画面の上の文と、DEMO を終わるボタン */
    notice: string
    end: string
  }
  /** 各ページのいちばん下の文（印刷にも出す。使う人が決めた文言） */
  footer: string
  /** ないページの文 */
  notFound: string
  /** ページの切り替え（読み上げ用の名前、グループ、項目） */
  nav: {
    label: string
    /** 長いページの下のほうで出す、メニューへ戻るボタン */
    backToMenu: string
    groups: { daily: string; review: string; care: string; records: string }
    items: {
      dashboard: string
      history: string
      daily: string
      pattern: string
      weekly: string
      monthly: string
      doses: string
      care: string
      timeInRange: string
      importCsv: string
    }
  }
  /** 記録がないとき（CSV をまだ読み込んでいないとき）の文 */
  noRecords: string
  /** 残してある CSV を、今の読み方では読めないときの文 */
  unreadableRecords: string
  /** 血糖値の単位 */
  glucoseUnit: string
  /** 血糖値の目安（bands.ts）の出典 */
  guidelineSource: string
  /** 低めの値の印の説明。below は目安の下限、hypo は低血糖の境目 */
  lowValueNote: (below: number, hypo: number) => string
  /** 最初のページに出すサイトの説明（使う人が決めた文言） */
  firstPage: {
    /** README の日本語の最初の文と同じ。検索結果に出る説明にも使う */
    description: string
    /** 見られるページ */
    pages: string
  }
  /** 最初のページで、Service Worker を使えないとき（JavaScript が切ってあるときも）の文 */
  cannotOpen: string
  /** 血糖値の範囲の書き方。数（mg/dL）は辞書に書かず、bands.ts の目安から渡す */
  range: {
    /** n 以上 */
    atLeast: (n: number) => string
    /** low から high まで（両端を含む） */
    between: (low: number, high: number) => string
    /** n 未満 */
    below: (n: number) => string
  }
  /** 値のない記録（インスリン・食事・メモ）の書き方。数は記録のまま渡すので、足したり組み合わせたりしない */
  note: {
    /** インスリン。units は同じ日時に入れた単位の数を記録の順に並べたもの（空なら数を書かない） */
    insulin: (units: readonly number[]) => string
    /** 食事。amounts は同じ日時に入れた量を記録の順に並べたもの（空なら量を書かない） */
    meal: (amounts: readonly MealAmount[]) => string
    /** 同じ日時のインスリン・食事・メモをつなぐ */
    join: (parts: readonly string[]) => string
  }
  /** 日付の書き方。date は YYYY-MM-DD */
  dates: {
    /** 年・月・日 */
    date: (date: string) => string
    /** 初日から最終日まで（1日だけならその日だけ） */
    range: (start: string, end: string) => string
    /** 年・月・日と曜日 */
    day: (date: string) => string
    /** 年を省いた月・日と曜日 */
    dayWithoutYear: (date: string) => string
    /** 表の中で使う短い月・日と曜日 */
    shortDay: (date: string) => string
    /** 年と月（month は YYYY-MM） */
    month: (month: string) => string
    /** グラフの中で使う短い月・日 */
    monthDay: (date: string) => string
  }
  /** 選んだ日・期間を表示するボタン（日付の欄の横） */
  show: string
  /** 値がないところ（平均・最低・最高など） */
  noValue: string
  /** 期間中に記録がどれだけあるか */
  availability: (days: number, daysWithData: number, count: number) => string
  /** 期間の選び方と書き方 */
  period: {
    /** 日数のタブの読み上げ用の名前と、各タブ */
    tabs: string
    days: (n: number) => string
    /** 期間の初日を選ぶ欄 */
    since: string
    /** 見出しの期間。range は dates.range で書いた初日〜最終日 */
    label: (range: string, days: number) => string
  }
  /** CSV を読み込む画面 */
  importCsv: ImportCsvWords
  /** 履歴のページ */
  history: HistoryWords
  /** 日内パターンのページ */
  pattern: PatternWords
  /** 目標範囲内であった時間のページ */
  tir: TirWords
  /** 週別サマリ・月別サマリのページ */
  summary: SummaryWords
  /** 日内グラフのページ */
  daily: DailyWords
  /** 投与と食事の記録のページ */
  doses: DosesWords
  /** ケアガイドの画面の言葉 */
  careGuide: CareGuideWords
  /** ダッシュボード */
  dashboard: DashboardWords
  /** このサイトについてと、トップの英語の一文 */
  about: AboutWords
}
