import type { Note, Reading } from '../readings/types'
import type { LibreGlucose, LibreRecord } from './export'

// LibreView の CSV の記録から、血糖値の記録と、値のない記録（インスリン・食事・メモ）を作る。
// 同じセンサーを複数のスマホで読むと、同じ血糖値の記録が端末ごとに数分ずれて入っている。全端末の記録を使い、重なった記録は1つにする。

/** 自動の記録の重なりとみなす間隔（分）。記録は15分ごとなので、その半分より短い差なら同じ記録 */
export const DUPLICATE_MINUTES = 7

const minutesOf = (r: { date: string; time: string }): number => Date.parse(`${r.date}T${r.time}:00Z`) / 60_000

/** 15分ごとの自動の記録。どの端末の記録でも、前に残した記録から7分以内のものは重なりとして除く */
const autoReadings = (records: readonly LibreRecord[]): Reading[] => {
  const sorted = records
    .filter((r): r is LibreGlucose => r.kind === 'auto')
    .toSorted((a, b) => minutesOf(a) - minutesOf(b))
  const kept: LibreGlucose[] = []
  for (const r of sorted) {
    const last = kept.at(-1)
    if (!last || minutesOf(r) - minutesOf(last) > DUPLICATE_MINUTES) kept.push(r)
  }
  return kept.map(({ date, time, value }) => ({ date, time, value, kind: 'auto' }))
}

/**
 * スキャンした値（アプリを開いている間の1分ごとの値も含む）。
 * 同じ日時・同じ値の行は（別の端末のものも）1つにする。同じ分でも値が違えば両方残す
 */
const scanReadings = (records: readonly LibreRecord[]): Reading[] => {
  const seen = new Set<string>()
  return records.flatMap((r) => {
    if (r.kind !== 'scan') return []
    const key = `${r.date} ${r.time} ${r.value}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{ date: r.date, time: r.time, value: r.value }]
  })
}

/** CSV の記録から、自動の記録（時刻の順）とスキャンした値（CSV の順）を作る */
export const readingsFromLibre = (records: readonly LibreRecord[]): Reading[] => [
  ...autoReadings(records),
  ...scanReadings(records),
]

type NoteRecord = Exclude<LibreRecord, LibreGlucose>
const isNoteRecord = (r: LibreRecord): r is NoteRecord => r.kind !== 'auto' && r.kind !== 'scan'

const addTo = (note: Note, r: NoteRecord) => {
  if (r.kind === 'insulin') note.insulin.push({ units: r.units })
  else if (r.kind === 'meal') note.meals.push({ amounts: r.amounts })
  else note.memos.push(r.text)
}

/**
 * インスリン・食事・メモを、付けた日時ごとに1つにまとめる（日時の順。同じ日時の中は CSV の順）。
 * 同じ日時に同じ内容があっても1件ずつ残す（血糖値と違い、別の端末で重なった記録は見ていない）
 */
export const notesFromLibre = (records: readonly LibreRecord[]): Note[] => {
  const byTime = new Map<string, Note>()
  for (const r of records.filter(isNoteRecord)) {
    const key = `${r.date} ${r.time}`
    const note = byTime.get(key) ?? { date: r.date, time: r.time, insulin: [], meals: [], memos: [] }
    byTime.set(key, note)
    addTo(note, r)
  }
  return [...byTime.values()].toSorted((a, b) => minutesOf(a) - minutesOf(b))
}
