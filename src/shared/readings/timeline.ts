import { isAuto } from './kind'
import { sortReadings } from './query'
import type { Note, Reading } from './types'

/** 履歴の1行。15分ごとの自動記録の行か、値のない記録（インスリン・食事・メモ）の行 */
export type HistoryEntry = {
  date: string
  time: string
  /** 値のない記録。自動記録の行にはない */
  note?: Note
  /** 自動記録の値か、値のない記録に添えたいちばん近い自動記録の値 */
  value?: number
  /** 添えた自動記録の時刻（HH:mm）。値のない記録の行だけ */
  valueTime?: string
}

const byDateTime = (a: { date: string; time: string }, b: { date: string; time: string }): number =>
  a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)

/** 日付ごとにまとめる。並びは入力の順を保つ。 */
export const groupByDate = <T extends { date: string }>(list: readonly T[]): Map<string, T[]> => {
  const groups = new Map<string, T[]>()
  for (const r of list) {
    const group = groups.get(r.date)
    if (group) group.push(r)
    else groups.set(r.date, [r])
  }
  return groups
}

/**
 * 値を添えるときに探す前後の幅（分）。自動記録は15分ごとで、端末によって1分ほどずれる（16分あくことがある）ので、
 * 記録と記録のちょうど真ん中のメモにも値が添えられる幅にする
 */
export const NEAREST_AUTO_MINUTES = 8

const epochMinutes = (r: { date: string; time: string }): number => Date.parse(`${r.date}T${r.time}:00Z`) / 60_000

/** 自動記録と、その日時（分）。値のない記録ごとに全部の自動記録の日時を読み直さないよう、先に1回だけ数にしておく */
type Stamped = { reading: Reading; at: number }
const stamped = (autos: readonly Reading[]): Stamped[] =>
  autos.map((reading) => ({ reading, at: epochMinutes(reading) }))

const nearestStamped = (autos: readonly Stamped[], target: number): Reading | undefined => {
  let best: Reading | undefined
  let bestGap = NEAREST_AUTO_MINUTES + 1
  for (const { reading, at } of autos) {
    const gap = Math.abs(at - target)
    if (gap < bestGap) {
      best = reading
      bestGap = gap
    }
  }
  return best
}

/**
 * その日時にいちばん近い自動記録（前後 NEAREST_AUTO_MINUTES 分以内）。なければ undefined。
 * autos は日時の順に並べて渡す（同じだけ離れていれば早いほうになる）
 */
export const nearestAuto = (autos: readonly Reading[], at: { date: string; time: string }): Reading | undefined =>
  nearestStamped(stamped(autos), epochMinutes(at))

/**
 * 値のない記録の行。日時の順に並べ、いちばん近い自動記録の値と時刻を添える。
 * readings はスキャンを含んでいてよい（自動記録だけを使う）。日をまたいだ自動記録も探すので、前後の日の分も渡してよい
 */
export const historyEntries = (readings: readonly Reading[], notes: readonly Note[]): HistoryEntry[] => {
  const autos = stamped(sortReadings(readings.filter(isAuto)))
  return notes.toSorted(byDateTime).map((note) => {
    const near = nearestStamped(autos, epochMinutes(note))
    const row = { date: note.date, time: note.time, note }
    return near ? { ...row, value: near.value, valueTime: near.time } : row
  })
}

/**
 * 履歴の行。期間（start〜end）の15分ごとの自動記録の行と、値のない記録の行（近い自動記録の値を添える）を時刻の順に並べる。
 * 同じ時刻なら自動記録が先。スキャンは並べない。readings・notes は期間で絞らずに渡してよい（値を添える自動記録は期間の外も探す）
 */
export const timelineEntries = (
  readings: readonly Reading[],
  notes: readonly Note[],
  { start, end }: { start: string; end: string },
): HistoryEntry[] => {
  const autoRows: HistoryEntry[] = sortReadings(
    readings.filter((r) => isAuto(r) && r.date >= start && r.date <= end),
  ).map((r) => ({ date: r.date, time: r.time, value: r.value }))
  const noteRows = historyEntries(
    readings,
    notes.filter((n) => n.date >= start && n.date <= end),
  )
  return [...autoRows, ...noteRows].toSorted(byDateTime)
}
