import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import { doseDays } from './doseLog'
import { DoseLogPage } from './DoseLogPage'

/** 投与と食事の記録（既定は最後の14日間）。血糖値の記録がなければトップに戻す */
export const doseLogRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const period = resolvePeriod(c, dates)
  return c.render(
    <DoseLogPage
      period={period}
      days={doseDays(records.readings, records.notes, period)}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.doses.title },
  )
})
