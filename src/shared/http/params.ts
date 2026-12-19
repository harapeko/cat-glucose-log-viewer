import type { Context } from 'hono'
import type { Period } from '../readings/period'
import type { Reading } from '../readings/types'
import type { AppEnv } from './env'
import { choosePeriod, daysHrefOf, keptForStart, type RecordDates } from './periodQuery'

/** 記録のある最初の日と最後の日（血糖値の記録から。時刻の順に並んでいること）。記録がなければ undefined */
export const recordDatesOf = (readings: readonly Reading[]): RecordDates | undefined => {
  const first = readings[0]
  const latest = readings.at(-1)
  return first && latest ? { first: first.date, latest: latest.date } : undefined
}

/** ?days=7|14|30|90・?start=YYYY-MM-DD（いつから）・?end=YYYY-MM-DD から期間を決める。何も指定がなければ最後の14日間 */
export const resolvePeriod = (c: Context<AppEnv>, dates: RecordDates): Period =>
  choosePeriod({ days: c.req.query('days'), start: c.req.query('start'), end: c.req.query('end') }, dates)

/** 日数のタブのリンク先（「いつから」の指定は外す） */
export const daysHref = (c: Context<AppEnv>): ((days: number) => string) => daysHrefOf(c.req.url)

/**
 * 「いつから」の欄。今の期間の初日を出し、選んだら今のページを ?start= で開き直す。
 * 選べるのは記録の最初の日からだが、14日間などが記録の最初より前から始まるときは、その初日から（今の初日を出せるように）
 */
export const startDateOf = (c: Context<AppEnv>, period: Period, dates: RecordDates) => ({
  action: new URL(c.req.url).pathname,
  value: period.start,
  min: period.start < dates.first ? period.start : dates.first,
  max: period.end,
  keep: keptForStart(c.req.url),
})
