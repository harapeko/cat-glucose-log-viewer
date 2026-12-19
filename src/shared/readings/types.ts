/** 1件の血糖値の記録。日付と時刻は CSV に書かれたまま（変換しない） */
export type Reading = {
  /** YYYY-MM-DD */
  date: string
  /** HH:mm（24時間表記） */
  time: string
  /** 血糖値（mg/dL） */
  value: number
  /**
   * センサーが15分ごとに自動で残した記録なら 'auto'。書いていなければスキャンした値。
   * スキャンは見たいときに続けて何回も読むので、平均や範囲内の割合には使わず、その日の最低・最高にだけ使う
   */
  kind?: 'auto'
}

/** 食事の量1つ。g: グラム / servings: 回分 */
export type MealAmount = { unit: 'g' | 'servings'; value: number }

/**
 * 値のない記録（インスリン・食事・メモ）を、付けた日時ごとにまとめたもの。
 * 記録は1件ずつ残す（量を足したり、食事とメモを組み合わせたりしない）
 */
export type Note = {
  /** YYYY-MM-DD */
  date: string
  /** HH:mm（24時間表記） */
  time: string
  /** インスリンの記録。units は入れた単位の数（持効型・超速効型の欄の順。数を入れていなければ空） */
  insulin: { units: number[] }[]
  /** 食事の記録。amounts は入れた量（量を入れていなければ空） */
  meals: { amounts: MealAmount[] }[]
  /** メモ（内容のあるものだけ） */
  memos: string[]
}
