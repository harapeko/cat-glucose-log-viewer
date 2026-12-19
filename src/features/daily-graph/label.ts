import type { Dictionary } from '../../shared/i18n/dictionary'
import { addDays } from '../../shared/readings/date'
import type { Reading } from '../../shared/readings/types'
import type { DayWindow } from './window'

// 日内グラフの見出しと時刻の書き方。言葉と日付の書き方は辞書から取る

const hourText = (hour: number) => `${String(hour).padStart(2, '0')}:00`

/** 範囲の見出し。0時からなら日付だけ、それ以外は始まりと終わりの日時（日本語なら「11月5日（木）18:00 〜 11月6日（金）18:00」） */
export const windowLabel = (window: DayWindow, dictionary: Dictionary): string =>
  window.start === 0
    ? dictionary.dates.day(window.date)
    : dictionary.daily.span(window.date, addDays(window.date, 1), hourText(window.start))

/** 記録の時刻。範囲の翌日の記録には日付を添える（日本語なら「11/6 00:04」） */
export const timeInWindow = (r: Pick<Reading, 'date' | 'time'>, window: DayWindow, dictionary: Dictionary): string =>
  r.date === window.date ? r.time : `${dictionary.dates.monthDay(r.date)} ${r.time}`
