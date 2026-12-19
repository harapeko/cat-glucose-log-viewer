import { addDays, weekStartOf } from './date'

/** 日数のタブで選べる日数 */
export const PERIOD_OPTIONS = [7, 14, 30, 90] as const
export type PeriodDays = (typeof PERIOD_OPTIONS)[number]

export type Period = {
  /** 期間の日数（初日と最終日を含む） */
  days: number
  /** 期間の初日（この日を含む） */
  start: string
  /** 期間の最終日（この日を含む） */
  end: string
  /** 日数のタブで選んだ期間なら、その日数 */
  option?: PeriodDays
}

export const isPeriodDays = (value: number): value is PeriodDays =>
  (PERIOD_OPTIONS as readonly number[]).includes(value)

export const makePeriod = (days: PeriodDays, end: string): Period => ({
  days,
  start: addDays(end, -(days - 1)),
  end,
  option: days,
})

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** start から end までの期間（両端を含む。「いつから」で選んだ期間） */
export const makeRange = (start: string, end: string): Period => ({
  days: Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / MS_PER_DAY) + 1,
  start,
  end,
})

/**
 * 期間（start〜end）がかかる週（月曜〜日曜）。期間の端の週は、期間に入る日だけにする。
 * 古い週から順に、記録のない週も含めて返す
 */
export const weeksIn = (start: string, end: string): { start: string; end: string }[] => {
  const weeks: { start: string; end: string }[] = []
  for (let monday = weekStartOf(start); monday <= end; monday = addDays(monday, 7)) {
    const sunday = addDays(monday, 6)
    weeks.push({ start: monday < start ? start : monday, end: sunday > end ? end : sunday })
  }
  return weeks
}
