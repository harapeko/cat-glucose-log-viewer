import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import { hrefWith } from '../../shared/http/url'
import { addMonths, isMonthString, monthCalendar, monthOf, monthRange } from './monthCalendar'
import { MonthlySummaryPage } from './MonthlySummaryPage'
import { dayRows, groupByWeek, sparklineMax, summaryOf } from './weeklySummary'
import { WeeklySummaryPage } from './WeeklySummaryPage'

/** 週別サマリ（既定は最後の14日間）。血糖値の記録がなければトップに戻す */
export const weeklySummaryRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const period = resolvePeriod(c, dates)
  const rows = dayRows(records.readings, records.notes, period.start, period.end)
  return c.render(
    <WeeklySummaryPage
      period={period}
      weeks={groupByWeek(rows, records.readings, period.start, period.end)}
      yMax={sparklineMax(rows)}
      omittedDays={period.days - rows.length}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.summary.weeklyTitle },
  )
})

/** 月別サマリ。週別サマリと同じ日ごとの値をカレンダーに並べるので、同じ feature から2つ目のルートとして出す */
export const monthlySummaryRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const query = c.req.query('month')
  // 存在しない月（2026-13 など）は、最後に記録がある日の月にする
  const month = isMonthString(query) ? query : monthOf(dates.latest)
  const { start, end } = monthRange(month)
  const rows = dayRows(records.readings, records.notes, start, end)
  return c.render(
    <MonthlySummaryPage
      month={month}
      weeks={monthCalendar(month)}
      rows={rows}
      total={summaryOf(rows, records.readings)}
      prevHref={hrefWith(c, { month: addMonths(month, -1) })}
      nextHref={hrefWith(c, { month: addMonths(month, 1) })}
    />,
    { title: c.var.dictionary.summary.monthlyTitle },
  )
})
