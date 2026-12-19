import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import { statsReadingsOf } from '../../shared/readings/kind'
import { average } from '../../shared/readings/query'
import { groupByDate, timelineEntries } from '../../shared/readings/timeline'
import { HistoryPage } from './HistoryPage'

/** 履歴（既定は最後の14日間）。血糖値の記録がなければトップに戻す */
export const historyRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const period = resolvePeriod(c, dates)
  // 15分ごとの自動記録をすべて並べ、インスリン・食事・メモの行を差し込む
  const days = [...groupByDate(timelineEntries(records.readings, records.notes, period))]
  // その日の平均は、添えた値ではなく15分ごとの自動記録から出す（添えた値で平均すると、メモを付けた時刻に偏る）
  const averageOf = (date: string) => average(statsReadingsOf(records.readings.filter((r) => r.date === date)))
  return c.render(
    <HistoryPage
      period={period}
      days={days}
      averageOf={averageOf}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.history.title },
  )
})
