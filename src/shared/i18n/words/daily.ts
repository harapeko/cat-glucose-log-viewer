// 辞書の形: 毎日見るページ（履歴・日内グラフ）

/** 履歴のページ */
export type HistoryWords = {
  title: string
  /** 一覧の説明。minutes は、値のない記録の行に値を添える前後の幅（分） */
  source: (minutes: number) => string
  /** 1日の件数と平均。average は値と単位か、値がないときの書き方 */
  summary: (autos: number, notes: number, average: string) => string
  /** 件数と平均と、日内グラフへのリンクのあいだの区切り */
  linkSeparator: string
  graphLink: string
  /** 値のない記録の行に添えた値の、元の自動記録の時刻 */
  valueFrom: (time: string) => string
}

/** 日内グラフのページ */
export type DailyWords = {
  title: string
  /** 日をまたぐ24時間の見出し。start の日の time から、翌日（end）の time まで */
  span: (start: string, end: string, time: string) => string
  /** 「何時から」のタブの読み上げ用の名前と、各タブ */
  windowStarts: string
  windowStart: (hour: number) => string
  /** 前の日・次の日へのリンク（読み上げ用の名前と、見える文） */
  prevDay: string
  prevDayLink: string
  nextDay: string
  nextDayLink: string
  /** 日付を選ぶ欄の読み上げ用の名前 */
  pickDate: string
  /** 15分ごとの記録の件数 */
  autoCount: (n: number) => string
  /** 記録がないとき（0時から / ほかの時刻から） */
  noRecordsDay: string
  noRecordsWindow: string
  /** 凡例。範囲の数は range の書き方で後ろに付ける */
  legend: { target: string; ideal: string; hypo: string; source: (unit: string, source: string) => string }
  /** グラフの低血糖の線に添える文 */
  hypoLine: (n: number) => string
  /** 最高・最低がスキャンした値のとき、その点に添える説明 */
  scan: (time: string, value: number, unit: string) => string
  /** グラフの読み方。gapHours は、線を点線にする記録のあきの時間 */
  explanation: (gapHours: number) => string
  /** 「何時から」のタブの説明（印刷しない） */
  windowHint: string
  /** 「1日」「期間」のタブの読み上げ用の名前と、各タブ */
  views: string
  view: { day: string; period: string }
  /** 期間の1日ごとのカード。値がなければ noValue を渡す */
  daySummary: (average: string, lowest: string, highest: string, unit: string) => string
  /** 値の記録がなく、インスリン・食事・メモだけの日 */
  noValues: string
  /** 1日のインスリン・食事・メモの一覧の読み上げ用の名前 */
  notesLabel: string
  noRecordsPeriod: string
  /** 1時間ごとの最高と最低の表 */
  hourly: { label: string; highest: string; lowest: string }
  /** 期間のページの説明。lowNote は低めの値の印の説明、omitted は記録がなく省いた日の数 */
  periodNote: (lowNote: string, source: string, omitted: number) => string
}
