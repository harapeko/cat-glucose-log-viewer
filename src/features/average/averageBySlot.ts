import { toMinutes } from '../../shared/readings/date'
import { average } from '../../shared/readings/query'
import type { Reading } from '../../shared/readings/types'

/** 1つの時間帯の長さ（時間） */
export const SLOT_HOURS = 3

export type Slot = {
  /** 時間帯の始まり（時） */
  startHour: number
  /** 時間帯の平均（mg/dL）。記録がなければ null */
  average: number | null
  count: number
}

/** 0:00 から3時間ごとの時間帯に分けて平均を出す。日付はまたいでまとめる。 */
export const averageBySlot = (list: readonly Reading[]): Slot[] =>
  Array.from({ length: 24 / SLOT_HOURS }, (_, i) => {
    const startHour = i * SLOT_HOURS
    const inSlot = list.filter((r) => Math.floor(toMinutes(r.time) / 60 / SLOT_HOURS) === i)
    return { startHour, average: average(inSlot), count: inSlot.length }
  })
