import { toMinutes } from './date'
import { statsReadingsOf } from './kind'
import type { Reading } from './types'

const compareReadings = (a: Reading, b: Reading): number => {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  return toMinutes(a.time) - toMinutes(b.time)
}

/** 記録を日時の順に並べる（同じ日時の中は元の順） */
export const sortReadings = (list: readonly Reading[]): Reading[] => list.toSorted(compareReadings)

/** 値の平均（四捨五入した整数）。記録がなければ null */
export const average = (list: readonly Reading[]): number | null =>
  list.length === 0 ? null : Math.round(list.reduce((sum, r) => sum + r.value, 0) / list.length)

/** 期間（start〜end。両端を含む）に入る記録 */
export const filterByRange = (list: readonly Reading[], start: string, end: string): Reading[] =>
  list.filter((r) => r.date >= start && r.date <= end)

/** 期間（start〜end）の集計用の記録（自動記録だけ。kind.ts の statsReadingsOf） */
export const statsInRange = (list: readonly Reading[], start: string, end: string): Reading[] =>
  statsReadingsOf(filterByRange(list, start, end))

/** いちばん高い値。記録がなければ 0 */
export const maxValueOf = (list: readonly Reading[]): number => list.reduce((max, r) => Math.max(max, r.value), 0)
