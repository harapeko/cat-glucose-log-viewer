import { addDays, isDateString, weekStartOf } from '../../shared/readings/date'

/** "YYYY-MM" の形で、実在する月なら true（2026-13 などは false）。形の検査は、その月の1日が日付として正しいかで行う */
export const isMonthString = (value: unknown): value is string =>
  typeof value === 'string' && isDateString(`${value}-01`)

/** 日付の月（"2026-11-05" → "2026-11"） */
export const monthOf = (date: string): string => date.slice(0, 7)

/** 前後の月（"2026-01" の -1 → "2025-12"） */
export const addMonths = (month: string, months: number): string => {
  const [y = 0, m = 1] = month.split('-').map(Number)
  const index = y * 12 + (m - 1) + months
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

/** 月の最初と最後の日 */
export const monthRange = (month: string): { start: string; end: string } => ({
  start: `${month}-01`,
  end: addDays(`${addMonths(month, 1)}-01`, -1),
})

/**
 * 月のカレンダー（月曜始まり、1行7日）。その月でない日は null
 * 例: 2026-11 は 11/1 が日曜日なので、1行目は [null×6, "2026-11-01"]
 */
export const monthCalendar = (month: string): (string | null)[][] => {
  const { start, end } = monthRange(month)
  const weeks: (string | null)[][] = []
  for (let monday = weekStartOf(start); monday <= end; monday = addDays(monday, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(monday, i)
        return date >= start && date <= end ? date : null
      }),
    )
  }
  return weeks
}
