import { toMinutes } from '../../shared/readings/date'
import { weeksIn } from '../../shared/readings/period'
import type { Reading } from '../../shared/readings/types'

/** 1時間の記録の分布。5・25・50（中央値）・75・95 パーセンタイル（mg/dL、丸める前の値）。グラフの帯と線に使う */
export type Quantiles = { p5: number; p25: number; p50: number; p75: number; p95: number }

export type HourStat = {
  /** 時（0〜23）。この時の 00分〜59分 の記録をまとめる */
  hour: number
  /** 記録の件数 */
  count: number
  /** 記録がある日の数 */
  days: number
  /** 記録がなければ null */
  quantiles: Quantiles | null
  /** 最低・最高（mg/dL）。時刻ごとの数値の表に使う。記録がなければ null */
  low: number | null
  high: number | null
}

/**
 * 小さい順に並べた値の p パーセンタイル（p は 0〜1）。値のあいだは線形に補う（Excel の PERCENTILE.INC と同じ）。
 * 例: [100, 200, 300, 400] の 0.25 → 位置 0.75 → 100 + 0.75 × 100 = 175
 */
export const percentile = (sorted: readonly number[], p: number): number => {
  const position = (sorted.length - 1) * p
  const lower = Math.floor(position)
  const low = sorted[lower] ?? Number.NaN
  const high = sorted[lower + 1] ?? low
  return low + (position - lower) * (high - low)
}

const quantilesOf = (sorted: readonly number[]): Quantiles | null =>
  sorted.length === 0
    ? null
    : {
        p5: percentile(sorted, 0.05),
        p25: percentile(sorted, 0.25),
        p50: percentile(sorted, 0.5),
        p75: percentile(sorted, 0.75),
        p95: percentile(sorted, 0.95),
      }

/**
 * 期間の記録を時刻ごと（1時間ずつ）にまとめる。日付はまたいで重ねる。
 * list は集計と同じ15分ごとの自動記録（スキャンは渡さない）
 */
export const hourlyPattern = (list: readonly Reading[]): HourStat[] =>
  Array.from({ length: 24 }, (_, hour) => {
    const inHour = list.filter((r) => Math.floor(toMinutes(r.time) / 60) === hour)
    const sorted = inHour.map((r) => r.value).toSorted((a, b) => a - b)
    return {
      hour,
      count: sorted.length,
      days: new Set(inHour.map((r) => r.date)).size,
      quantiles: quantilesOf(sorted),
      low: sorted[0] ?? null,
      high: sorted.at(-1) ?? null,
    }
  })

/** 分布のある時間 */
export type FilledHour = HourStat & { quantiles: Quantiles }

const isFilled = (h: HourStat | undefined): h is FilledHour => h?.quantiles != null

/** 記録のある時間を、続いているところごとにまとめる。記録のない時間で帯と線を切る */
export const runsOf = (hours: readonly HourStat[]): FilledHour[][] => {
  const runs: FilledHour[][] = []
  hours.forEach((h, i) => {
    if (!isFilled(h)) return
    const last = runs.at(-1)
    if (last && isFilled(hours[i - 1])) last.push(h)
    else runs.push([h])
  })
  return runs
}

/** 1週間の日内パターン（期間の端の週は、期間に入る日だけ） */
export type WeekPattern = { start: string; end: string; count: number; hours: HourStat[] }

/**
 * 週（月曜〜日曜）ごとの日内パターン。古い週から順に、期間がかかるすべての週を出す（記録のない週は count 0）。
 * list は集計用の記録（自動記録）
 */
export const weeklyPatterns = (list: readonly Reading[], start: string, end: string): WeekPattern[] =>
  weeksIn(start, end).map((week) => {
    const inWeek = list.filter((r) => r.date >= week.start && r.date <= week.end)
    return { ...week, count: inWeek.length, hours: hourlyPattern(inWeek) }
  })

/** 1時間ごとの分布の95パーセンタイルのいちばん高い値（記録がなければ 0） */
const hoursTop = (hours: readonly HourStat[]): number =>
  Math.max(0, ...hours.flatMap((h) => (h.quantiles ? [h.quantiles.p95] : [])))

/**
 * 期間全体のグラフと週ごとのグラフで、縦軸をそろえるための上の端の候補。
 * どちらのグラフの95パーセンタイルも入るよう、いちばん高いものを選ぶ（記録がなければ 0）
 */
export const patternTop = (hours: readonly HourStat[], weeks: readonly WeekPattern[]): number =>
  Math.max(hoursTop(hours), ...weeks.map((w) => hoursTop(w.hours)))
