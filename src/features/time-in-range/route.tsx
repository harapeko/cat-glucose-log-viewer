import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import { maxValueOf, statsInRange } from '../../shared/readings/query'
import { groupByDate } from '../../shared/readings/timeline'
import { calcTimeInRange, weeklyTimeInRange } from './calcTimeInRange'
import { TimeInRangePage } from './TimeInRangePage'

/** 目標範囲内であった時間（既定は最後の14日間）。血糖値の記録がなければトップに戻す */
export const timeInRangeRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const period = resolvePeriod(c, dates)
  const list = statsInRange(records.readings, period.start, period.end)
  // 段の上の端は、記録全体の最高値に合わせる（期間を変えても段がそろう）
  const scaleMax = maxValueOf(records.readings)
  return c.render(
    <TimeInRangePage
      period={period}
      result={calcTimeInRange(list, scaleMax)}
      weeks={weeklyTimeInRange(list, period.start, period.end, scaleMax)}
      daysWithData={groupByDate(list).size}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.tir.title },
  )
})
