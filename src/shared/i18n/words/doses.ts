// 辞書の形: 投与と食事の記録のページ

export type DosesWords = {
  title: string
  /** 注射も食事もない期間 */
  empty: string
  /** 表の見出し */
  head: { day: string; morning: string; morningLow: string; evening: string; eveningLow: string; meals: string }
  /** 注射の単位（列が注射なので「インスリン」とは書かない。数を入れていなければ注射と分かる書き方） */
  units: (units: readonly number[]) => string
  /** 注射前の食事の見出しと、1つずつの書き方。gap は注射の何分前か（0 なら同じ時刻） */
  mealsBefore: string
  mealBefore: (when: string, gap: number) => string
  /** 食前・打つ前の値。value が undefined なら記録なし */
  beforeBoth: (value: number, time: string) => string
  beforeMeal: (value: number | undefined, time: string | undefined) => string
  before: (value: number | undefined, time: string | undefined) => string
  /** 最低値がスキャンした値のときの印と、次の注射がまだないとき */
  scanMark: string
  untilEnd: string
  /** 注射の前の日・次の日の時刻 */
  prevDay: (time: string) => string
  nextDay: (time: string) => string
  /** 表の見方。数は doseLog.ts の決まった数から渡す */
  note: (rules: {
    eveningHour: number
    lookbackHours: number
    lowestFromHours: number
    beforeMinutes: number
    unit: string
  }) => string
}
