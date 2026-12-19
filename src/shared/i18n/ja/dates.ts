// 日本語の日付の書き方
import { weekdayOf } from '../../readings/date'
import type { Dictionary } from '../dictionary'

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const

const ymd = (date: string) => {
  const [y = 0, m = 0, d = 0] = date.split('-').map(Number)
  return { y, m, d }
}
const weekday = (date: string) => `（${WEEKDAYS[weekdayOf(date)] ?? ''}）`
/** 2026年4月10日 */
const date = (text: string) => {
  const { y, m, d } = ymd(text)
  return `${y}年${m}月${d}日`
}
/** 2026年10月30日〜11月5日（同じ年なら終わりの年は省く） */
const range = (start: string, end: string) => {
  if (start === end) return date(start)
  const { m, d } = ymd(end)
  return `${date(start)}〜${ymd(start).y === ymd(end).y ? `${m}月${d}日` : date(end)}`
}
/** 2026年4月10日（金） */
export const day = (text: string) => `${date(text)}${weekday(text)}`
/** 4/10 */
export const monthDay = (text: string) => {
  const { m, d } = ymd(text)
  return `${m}/${d}`
}
/** 4月10日（金） */
export const dayWithoutYear = (text: string) => {
  const { m, d } = ymd(text)
  return `${m}月${d}日${weekday(text)}`
}

export const dates: Dictionary['dates'] = {
  month: (text) => {
    const [y = 0, m = 0] = text.split('-').map(Number)
    return `${y}年${m}月`
  },
  date,
  range,
  day,
  dayWithoutYear,
  shortDay: (text) => `${monthDay(text)}${weekday(text)}`,
  monthDay,
}
