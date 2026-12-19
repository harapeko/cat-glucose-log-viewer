import { addDays } from '../../shared/readings/date'
import { statsReadingsOf } from '../../shared/readings/kind'
import { average, sortReadings } from '../../shared/readings/query'
import { groupByDate } from '../../shared/readings/timeline'
import type { Note, Reading } from '../../shared/readings/types'

export type DayRecord = {
  date: string
  /** その日のすべての記録（自動記録とスキャン。時刻の順）。グラフ（線は自動記録だけ）と1時間ごとの最高・最低に使う */
  readings: Reading[]
  /** その日の値のない記録（時刻の順） */
  notes: Note[]
  /** 平均は自動記録から、最低・最高はスキャンも含むすべての記録から。値の記録がなければ null */
  average: number | null
  lowest: number | null
  highest: number | null
}

const extremesOf = (day: readonly Reading[]) => {
  const values = day.map((r) => r.value)
  return values.length === 0
    ? { lowest: null, highest: null }
    : { lowest: Math.min(...values), highest: Math.max(...values) }
}

/** 期間の1日ごとの記録。記録も値のない記録もない日は出さない。readings・notes は期間で絞らずに渡してよい */
export const dayRecords = (
  readings: readonly Reading[],
  notes: readonly Note[],
  start: string,
  end: string,
): DayRecord[] => {
  const readingsByDate = groupByDate(readings)
  const notesByDate = groupByDate(notes)
  const result: DayRecord[] = []
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const day = sortReadings(readingsByDate.get(date) ?? [])
    const dayNotes = (notesByDate.get(date) ?? []).toSorted((a, b) => a.time.localeCompare(b.time))
    if (day.length === 0 && dayNotes.length === 0) continue
    result.push({ date, readings: day, notes: dayNotes, average: average(statsReadingsOf(day)), ...extremesOf(day) })
  }
  return result
}
