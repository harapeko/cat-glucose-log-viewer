import { addDays, toMinutes } from '../../shared/readings/date'
import type { Reading } from '../../shared/readings/types'

// 日内グラフに出す24時間（何日の何時から）と、その中の位置の計算。見出しや時刻の書き方は辞書から作る（label.ts）

/** 日時を持つもの（記録と、値のない記録） */
type Timed = Pick<Reading, 'date' | 'time'>

/** 日内グラフの24時間を何時から始めるか。0 なら 0時〜24時 */
export const WINDOW_STARTS = [0, 6, 12, 18] as const
export type WindowStart = (typeof WINDOW_STARTS)[number]

const MINUTES_PER_DAY = 24 * 60

/** 表示する24時間。date の start 時から、翌日の start 時の手前まで */
export type DayWindow = { date: string; start: WindowStart }

/** ?from= の値から開始時刻を決める。決まった値（0・6・12・18）の書き方でなければ 0時 */
export const parseWindowStart = (value: string | undefined): WindowStart =>
  WINDOW_STARTS.find((hour) => String(hour) === value) ?? 0

/** 記録 r を含む範囲の始まりの日。始まりの時刻より前の記録は、前の日から始まる範囲に入る */
export const windowDateOf = (r: Reading, start: WindowStart): string =>
  toMinutes(r.time) >= start * 60 ? r.date : addDays(r.date, -1)

/** 範囲の始まりから数えた分。範囲の日か翌日の記録であること（グラフの横の位置に使う） */
export const offsetInWindow = (r: Timed, window: DayWindow): number =>
  (r.date === window.date ? 0 : MINUTES_PER_DAY) + toMinutes(r.time) - window.start * 60

/** 範囲の始まりから数えた分（0〜1439）。範囲の外の記録は null */
export const minutesInWindow = (r: Timed, window: DayWindow): number | null => {
  if (r.date !== window.date && r.date !== addDays(window.date, 1)) return null
  const minutes = offsetInWindow(r, window)
  return minutes >= 0 && minutes < MINUTES_PER_DAY ? minutes : null
}

/** 範囲に入る記録を、時間の順に並べて返す（日をまたぐ範囲では2日分から集める） */
export const readingsInWindow = <T extends Timed>(all: readonly T[], window: DayWindow): T[] =>
  all
    .map((r) => ({ r, minutes: minutesInWindow(r, window) }))
    .filter((p): p is { r: T; minutes: number } => p.minutes !== null)
    .toSorted((a, b) => a.minutes - b.minutes)
    .map((p) => p.r)

/** 範囲の中で日付が変わる位置（始まりから数えた分）。0時から始まる範囲では変わらないので null */
export const midnightIn = (window: DayWindow): number | null =>
  window.start === 0 ? null : MINUTES_PER_DAY - window.start * 60
