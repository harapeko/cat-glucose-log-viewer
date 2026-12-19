import { type Context, Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import type { RecordDates } from '../../shared/http/periodQuery'
import { hrefWith } from '../../shared/http/url'
import { addDays, isDateString } from '../../shared/readings/date'
import { isPeriodDays } from '../../shared/readings/period'
import type { Note, Reading } from '../../shared/readings/types'
import { DailyGraphPage } from './DailyGraphPage'
import { dayRecords } from './dayRecords'
import { DayRecordsPage } from './DayRecordsPage'
import type { DailyView } from './ViewTabs'
import { parseWindowStart, readingsInWindow, type WindowStart, windowDateOf } from './window'

/** 記録（血糖値・値のない記録）と、記録のある最初と最後の日、最後の血糖値の記録 */
type Data = { readings: Reading[]; notes: Note[]; dates: RecordDates; latest: Reading }

/** 今のページの URL（選んでいるタブのリンク先） */
const selfHref = (c: Context<AppEnv>): string => {
  const url = new URL(c.req.url)
  return `${url.pathname}${url.search}`
}

/** 「1日」と「期間」を行き来しても消えないクエリ（期間の日数・いつから・「18時から」）。それぞれの見方では使わないものも持ち回る */
const carried = (c: Context<AppEnv>): Record<string, string> => {
  const days = c.req.query('days')
  const since = c.req.query('start')
  const start = parseWindowStart(c.req.query('from'))
  return {
    ...(isPeriodDays(Number(days)) ? { days: String(days) } : {}),
    ...(isDateString(since) ? { start: since } : {}),
    ...(start === 0 ? {} : { from: String(start) }),
  }
}

const withQuery = (path: string, query: Record<string, string>): string =>
  `${path}?${new URLSearchParams(query).toString()}`

/** 日付の指定がなければ、最後の記録を含む範囲を表示する（18時からなら、今朝の記録は昨日の18時からの範囲に入る） */
const resolveWindowDate = (query: string | undefined, latest: Reading, start: WindowStart): string =>
  isDateString(query) ? query : windowDateOf(latest, start)

/** 1日: 24時間の日内グラフ */
const renderDay = (c: Context<AppEnv>, { readings, notes, latest }: Data) => {
  const start = parseWindowStart(c.req.query('from'))
  const date = resolveWindowDate(c.req.query('date'), latest, start)
  const span = { date, start }
  return c.render(
    <DailyGraphPage
      span={span}
      readings={readingsInWindow(readings, span)}
      notes={readingsInWindow(notes, span)}
      prevHref={hrefWith(c, { date: addDays(date, -1) })}
      nextHref={hrefWith(c, { date: addDays(date, 1) })}
      hrefForStart={(next) => hrefWith(c, { from: next })}
      // 期間へ切り替えるときは、見ていた24時間の終わりの日を期間の最終日にする（「18時から」なら翌日）
      hrefForView={(view: DailyView) =>
        view === 1
          ? selfHref(c)
          : withQuery('/daily', { view: 'period', end: start === 0 ? date : addDays(date, 1), ...carried(c) })
      }
      keep={start === 0 ? {} : { from: String(start) }}
    />,
    { title: c.var.dictionary.daily.title },
  )
}

/** 期間: 期間の日内グラフを1日1枚で並べる（既定は最後の14日間） */
const renderPeriod = (c: Context<AppEnv>, { readings, notes, dates }: Data) => {
  const period = resolvePeriod(c, dates)
  const days = dayRecords(readings, notes, period.start, period.end)
  return c.render(
    <DayRecordsPage
      period={period}
      days={days}
      omittedDays={period.days - days.length}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
      // 1日へ切り替えるときは、期間の最終日を開く
      hrefForView={(view: DailyView) =>
        view === 2 ? selfHref(c) : withQuery('/daily', { date: period.end, ...carried(c) })
      }
    />,
    { title: c.var.dictionary.daily.title },
  )
}

/** 日内グラフ（1日・期間）。血糖値の記録がなければトップに戻す */
export const dailyGraphRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  const latest = records.kind === 'ok' ? records.readings.at(-1) : undefined
  if (records.kind !== 'ok' || dates === undefined || latest === undefined) return c.redirect('/')
  const data = { readings: records.readings, notes: records.notes, dates, latest }
  return c.req.query('view') === 'period' ? renderPeriod(c, data) : renderDay(c, data)
})
