import { BAND_KEYS, type BandKey, bandOf } from '../../shared/readings/bands'
import { weeksIn } from '../../shared/readings/period'
import { maxValueOf } from '../../shared/readings/query'
import { type RangeStep, rangeSteps, stepMatches } from '../../shared/readings/rangeSteps'
import type { Reading } from '../../shared/readings/types'

type TimeInRangeRow = { band: BandKey; count: number; percent: number }
type TimeInRangeStepRow = { step: RangeStep; count: number; percent: number }
export type TimeInRange = {
  total: number
  /** 目安の4区分（301以上 / 80–300 / 60–79 / 60未満）。「目標範囲内」の割合に使う */
  rows: TimeInRangeRow[]
  /** 80 から上を 100 ずつに分けた段。横棒に使う */
  steps: TimeInRangeStepRow[]
}

/**
 * 件数を整数の割合（%）にする。範囲ごとに四捨五入するので、同じ件数なら必ず同じ割合になる。
 * そのかわり、合計は100にならないことがある（例: 2,2,2,1件 → 29,29,29,14%）。
 */
export const toPercent = (count: number, total: number): number => (total === 0 ? 0 : Math.round((count / total) * 100))

/**
 * 範囲ごとの記録の件数と割合。割合は記録の件数で数える（時間の長さではない）。
 * scaleMax は記録全体の最高値で、100 ずつの段の上の端をそこまで出す（期間の記録のほうが高ければ、そちらに合わせる）
 */
export const calcTimeInRange = (list: readonly Reading[], scaleMax = 0): TimeInRange => {
  const rows = BAND_KEYS.map((band) => {
    const count = list.filter((r) => bandOf(r.value) === band).length
    return { band, count, percent: toPercent(count, list.length) }
  })
  const steps = rangeSteps(Math.max(scaleMax, maxValueOf(list))).map((step) => {
    const count = list.filter((r) => stepMatches(step, r.value)).length
    return { step, count, percent: toPercent(count, list.length) }
  })
  return { total: list.length, rows, steps }
}

/** 1週間の割合。期間の端の週は、期間に入る日だけ */
export type WeekTimeInRange = {
  start: string
  end: string
  total: number
  /** 目安の4区分。「範囲内 ○%」に使う */
  rows: TimeInRangeRow[]
  /** 100 ずつの段。帯に使う。どの週も同じ段 */
  steps: TimeInRangeStepRow[]
}

/**
 * 週（月曜〜日曜）ごとの割合。古い週から順に、期間がかかるすべての週を出す（記録のない週は total 0）。
 * list は集計用の記録（自動記録）。段は期間全体の横棒と同じく、scaleMax（記録全体の最高値）と list の最高値の高いほうまで出し、どの週もそろえる
 */
export const weeklyTimeInRange = (
  list: readonly Reading[],
  start: string,
  end: string,
  scaleMax = 0,
): WeekTimeInRange[] => {
  const stepMax = Math.max(scaleMax, maxValueOf(list))
  return weeksIn(start, end).map((week) => {
    const inWeek = list.filter((r) => r.date >= week.start && r.date <= week.end)
    const { rows, steps } = calcTimeInRange(inWeek, stepMax)
    return { ...week, total: inWeek.length, rows, steps }
  })
}
