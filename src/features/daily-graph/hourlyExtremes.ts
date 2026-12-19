import { toMinutes } from '../../shared/readings/date'
import type { Reading } from '../../shared/readings/types'

/** 1時間の最高と最低（mg/dL）。記録がなければどちらも null */
export type HourExtremes = { hour: number; highest: number | null; lowest: number | null }

/** 1日の記録を 00時台〜23時台に分け、それぞれの最高と最低を出す（スキャンも含むすべての記録から） */
export const hourlyExtremes = (readings: readonly Reading[]): HourExtremes[] =>
  Array.from({ length: 24 }, (_, hour) => {
    const values = readings.filter((r) => Math.floor(toMinutes(r.time) / 60) === hour).map((r) => r.value)
    return values.length === 0
      ? { hour, highest: null, lowest: null }
      : { hour, highest: Math.max(...values), lowest: Math.min(...values) }
  })
