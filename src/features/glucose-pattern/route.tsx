import { Hono } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, recordDatesOf, resolvePeriod, startDateOf } from '../../shared/http/params'
import { careMarks } from '../../shared/readings/care'
import { statsInRange } from '../../shared/readings/query'
import { groupByDate } from '../../shared/readings/timeline'
import { GlucosePatternPage } from './GlucosePatternPage'
import { hourlyPattern, weeklyPatterns } from './hourlyPattern'

/** 日内パターン（既定は最後の14日間）。血糖値の記録がなければトップに戻す */
export const glucosePatternRoute = new Hono<AppEnv>().get('/', (c) => {
  const { records } = c.var
  const dates = records.kind === 'ok' ? recordDatesOf(records.readings) : undefined
  if (records.kind !== 'ok' || dates === undefined) return c.redirect('/')
  const period = resolvePeriod(c, dates)
  // 帯と線は集計と同じ自動記録。食事とインスリンは値のない記録から
  const list = statsInRange(records.readings, period.start, period.end)
  const marks = careMarks(records.notes.filter((n) => n.date >= period.start && n.date <= period.end))
  return c.render(
    <GlucosePatternPage
      period={period}
      hours={hourlyPattern(list)}
      weeks={weeklyPatterns(list, period.start, period.end)}
      marks={marks}
      daysWithData={groupByDate(list).size}
      count={list.length}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.pattern.title },
  )
})
