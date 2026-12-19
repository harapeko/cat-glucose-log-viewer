// 辞書の形: 振り返るページ（日内パターン・目標範囲内であった時間・週別サマリ・月別サマリ）

/** 日内パターンのページ */
export type PatternWords = {
  title: string
  /** 時（0〜23）の書き方 */
  hour: (hour: number) => string
  /** グラフのカードの説明と、グラフの読み方 */
  overlay: string
  legend: (source: string) => string
  /** 中央値の点の説明 */
  medianTitle: (median: { hour: string; value: number; unit: string; days: number; count: number }) => string
  /** 食事とインスリンの段の名前 */
  meal: string
  insulin: string
  /** 時刻ごとの数値の表 */
  tableTitle: string
  tableNote: (unit: string) => string
  head: readonly [string, string, string, string]
  /** 週ごとの日内パターン。week は週の見出し（start・end は YYYY-MM-DD） */
  weeklyTitle: string
  weeklyNote: string
  week: (start: string, end: string, count: number) => string
}

/** 目標範囲内であった時間のページ */
export type TirWords = {
  title: string
  /** 横棒のカードの説明 */
  note: (unit: string) => string
  /** 横棒の割合と件数 */
  percent: (percent: number) => string
  count: (count: number) => string
  /** 目標範囲の書き方。range は range.between で書いた範囲 */
  target: (range: string, unit: string, source: string) => string
  /** 週ごとの割合（start・end は YYYY-MM-DD） */
  weeklyTitle: string
  weeklyNote: string
  week: (start: string, end: string) => string
  noRecords: string
  inRange: (percent: number, total: number) => string
  segment: (label: string, percent: number, count: number) => string
}

/** 週別サマリ・月別サマリのページ */
export type SummaryWords = {
  weeklyTitle: string
  weeklyNote: string
  /** 表の見出し */
  head: {
    day: string
    chart: string
    average: string
    inRange: string
    lowest: string
    highest: string
    meals: string
    insulin: string
  }
  /** 週の見出し（start・end は YYYY-MM-DD） */
  weekHeading: (start: string, end: string) => string
  weekTotal: string
  /** 食事の回数と、インスリンの時刻の並べ方 */
  meals: (count: number) => string
  times: (times: readonly string[]) => string
  /** 1日の小さなグラフの読み上げ用の名前 */
  sparkline: (date: string) => string
  /** 表の説明。low・high は範囲内の区切り、lowNote は低めの値の印の説明、omitted は省いた日の数 */
  footnote: (note: {
    low: number
    high: number
    unit: string
    lowNote: string
    source: string
    omitted: number
  }) => string
  /** 月別サマリ。weekdays は月曜から日曜まで */
  monthlyTitle: string
  monthNav: string
  prevMonth: string
  nextMonth: string
  calendar: string
  weekdays: readonly [string, string, string, string, string, string, string]
  /** 最低〜最高のあいだの記号 */
  to: string
  /** 1日の食事とインスリンの回数 */
  counts: (meals: number, insulin: number) => string
  /** 月のまとめ。値は書き方を決めた文字（値がなければ noValue） */
  monthTotal: (total: {
    days: number
    average: string
    inRange: string
    lowest: string
    highest: string
    unit: string
  }) => string
  /** カレンダーの説明 */
  monthNote: (note: { lowNote: string; low: number; high: number; unit: string; source: string }) => string
}
