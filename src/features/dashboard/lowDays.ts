import { TARGET_RANGE } from '../../shared/readings/bands'
import type { Reading } from '../../shared/readings/types'

/** 低かった日の1行 */
export type LowDay = { date: string; reading: Reading }

/**
 * 期間（start〜end）のうち、その日の最低値が変動範囲の目安の下限（80）未満だった日。古い順。
 * 最低値はスキャンも含めて選ぶ（日内グラフの最低と同じ）。readings は日時の順に渡す（同じ値なら早い時刻を選ぶ）
 */
export const lowDays = (readings: readonly Reading[], start: string, end: string): LowDay[] => {
  const lowest = new Map<string, Reading>()
  for (const r of readings) {
    if (r.date < start || r.date > end) continue
    const current = lowest.get(r.date)
    if (current === undefined || r.value < current.value) lowest.set(r.date, r)
  }
  // Map は入れた順（readings の日時の順 = 古い日から）に並ぶ
  return [...lowest.entries()]
    .filter(([, r]) => r.value < TARGET_RANGE.low)
    .map(([date, reading]) => ({ date, reading }))
}
