import { bandOf } from '../../shared/readings/bands'
import { careMarks } from '../../shared/readings/care'
import { addDays, weekStartOf } from '../../shared/readings/date'
import { statsReadingsOf } from '../../shared/readings/kind'
import { average } from '../../shared/readings/query'
import type { Note, Reading } from '../../shared/readings/types'

/** 記録の値のまとめ。記録がなければどれも null */
export type Figures = {
  /** 平均（15分ごとの自動記録から） */
  average: number | null
  /** 80〜300 に入った割合（%、整数） */
  inRange: number | null
  /** 最低・最高（スキャンも含むすべての記録から） */
  lowest: number | null
  highest: number | null
}

export type DayRow = Figures & {
  date: string
  /** グラフの線に使う記録（15分ごとの自動記録）。時刻の順 */
  line: Reading[]
  /** 食事の時刻・インスリンの時刻（時刻の順、同じ時刻は1つ）。食事の回数は、食事のあった時刻の数 */
  mealTimes: string[]
  insulinTimes: string[]
}

export type WeekGroup = Figures & {
  /** 週の始まり（月曜日）と終わり（日曜日）。期間の端の週は、期間に入る日だけ */
  start: string
  end: string
  days: DayRow[]
}

// 範囲内かどうかは bands.ts の区切り（80〜300）で決める
const inTarget = (v: number) => bandOf(v) === 'inRange'

/** stats は平均・範囲内に使う記録、all は最低・最高に使うすべての記録 */
const figuresOf = (stats: readonly Reading[], all: readonly Reading[]): Figures => {
  const values = all.map((r) => r.value)
  return {
    average: average(stats),
    inRange:
      stats.length === 0 ? null : Math.round((stats.filter((r) => inTarget(r.value)).length / stats.length) * 100),
    lowest: values.length === 0 ? null : Math.min(...values),
    highest: values.length === 0 ? null : Math.max(...values),
  }
}

const uniqueSorted = (times: readonly string[]) => [...new Set(times)].toSorted()

/**
 * 期間の1日ごとの行。記録も値のない記録もない日は出さない。readings・notes は期間で絞らずに渡してよい
 */
export const dayRows = (readings: readonly Reading[], notes: readonly Note[], start: string, end: string): DayRow[] => {
  const rows: DayRow[] = []
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const all = readings.filter((r) => r.date === date)
    const dayNotes = notes.filter((n) => n.date === date)
    if (all.length === 0 && dayNotes.length === 0) continue
    const line = statsReadingsOf(all).toSorted((a, b) => a.time.localeCompare(b.time))
    const marks = careMarks(dayNotes)
    rows.push({
      date,
      line,
      ...figuresOf(line, all),
      mealTimes: uniqueSorted(marks.filter((m) => m.kind === 'meal').map((m) => m.time)),
      insulinTimes: uniqueSorted(marks.filter((m) => m.kind === 'insulin').map((m) => m.time)),
    })
  }
  return rows
}

/** 何日分かの行をまとめた値。日ごとの値の平均ではなく、それらの日の記録をまとめて出す（週・月のまとめに使う） */
export const summaryOf = (days: readonly DayRow[], readings: readonly Reading[]): Figures => {
  const dates = new Set(days.map((d) => d.date))
  return figuresOf(
    days.flatMap((d) => d.line),
    readings.filter((r) => dates.has(r.date)),
  )
}

/**
 * 日ごとの行を週（月曜〜日曜）にまとめる。週の値は、その週の記録をまとめて出す（日ごとの値の平均ではない）。
 * 期間の端の週は、始まりと終わりを期間（start〜end）に合わせる
 */
export const groupByWeek = (
  rows: readonly DayRow[],
  readings: readonly Reading[],
  start: string,
  end: string,
): WeekGroup[] => {
  const weeks = new Map<string, DayRow[]>()
  for (const row of rows) {
    const key = weekStartOf(row.date)
    weeks.set(key, [...(weeks.get(key) ?? []), row])
  }
  return [...weeks].map(([monday, days]) => {
    const sunday = addDays(monday, 6)
    return {
      start: monday < start ? start : monday,
      end: sunday > end ? end : sunday,
      days,
      ...summaryOf(days, readings),
    }
  })
}

// 小さなグラフの縦軸の上限。変動範囲の上限 300 の上に少し余白を残す（日内グラフと同じ）
const MIN_SPARKLINE_MAX = 350
const SPARKLINE_STEP = 50

/** 一覧のすべての行でそろえる、小さなグラフの縦軸の上限（350 か、いちばん高い値を 50 に切り上げた値の大きいほう） */
export const sparklineMax = (rows: readonly DayRow[]): number => {
  const top = Math.max(0, ...rows.flatMap((r) => r.line.map((l) => l.value)))
  return Math.max(MIN_SPARKLINE_MAX, Math.ceil(top / SPARKLINE_STEP) * SPARKLINE_STEP)
}
