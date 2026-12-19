import type { Context } from 'hono'
import type { AppEnv } from '../../shared/http/env'
import { daysHref, resolvePeriod, startDateOf } from '../../shared/http/params'
import type { RecordDates } from '../../shared/http/periodQuery'
import { statsReadingsOf } from '../../shared/readings/kind'
import { filterByRange, maxValueOf } from '../../shared/readings/query'
import { groupByDate } from '../../shared/readings/timeline'
import type { Reading } from '../../shared/readings/types'
import { averageBySlot } from '../average/averageBySlot'
import { calcTimeInRange, weeklyTimeInRange } from '../time-in-range/calcTimeInRange'
import { DashboardPage } from './DashboardPage'
import type { DetailLink } from './DetailLinks'
import { lowDays } from './lowDays'

/** 期間を選ぶクエリ（日数・いつから・最終日）。ほかのページでも同じ意味になる */
const PERIOD_QUERY = ['days', 'start', 'end'] as const

/** 今の URL から、期間を選ぶクエリだけを取り出す（「?」から。なければ空） */
const periodSearch = (url: string): string => {
  const from = new URL(url).searchParams
  const query = new URLSearchParams()
  for (const name of PERIOD_QUERY) {
    const value = from.get(name)
    if (value !== null) query.set(name, value)
  }
  const search = query.toString()
  return search === '' ? '' : `?${search}`
}

/**
 * くわしく見るページへの入口。期間を引き継ぐ。
 * 月別サマリは、期間の中で最初に記録がある日の月を開く（期間の最初の月だと、記録のない月になることがある）
 */
const detailLinks = (c: Context<AppEnv>, search: string, firstDay: string): DetailLink[] => {
  const { nav, dashboard } = c.var.dictionary
  return [
    { href: `/pattern${search}`, label: nav.items.pattern, description: dashboard.details.pattern },
    { href: `/weekly${search}`, label: nav.items.weekly, description: dashboard.details.weekly },
    { href: `/doses${search}`, label: nav.items.doses, description: dashboard.details.doses },
    {
      href: `/daily${search === '' ? '?' : `${search}&`}view=period`,
      label: dashboard.detailLabels.dailyPeriod,
      description: dashboard.details.dailyPeriod,
    },
    { href: `/history${search}`, label: nav.items.history, description: dashboard.details.history },
    {
      href: `/monthly?month=${firstDay.slice(0, 7)}`,
      label: nav.items.monthly,
      description: dashboard.details.monthly,
    },
  ]
}

/** ダッシュボード（リブレ期間のふりかえり）。トップで、血糖値の記録があるときに出す */
export const renderDashboard = (c: Context<AppEnv>, readings: readonly Reading[], dates: RecordDates) => {
  const period = resolvePeriod(c, dates)
  const periodReadings = filterByRange(readings, period.start, period.end)
  // 平均・範囲内は自動記録から。段の上の端は記録全体の最高値
  const stats = statsReadingsOf(periodReadings)
  const scaleMax = maxValueOf(readings)
  return c.render(
    <DashboardPage
      period={period}
      periodReadings={periodReadings}
      slots={averageBySlot(stats)}
      timeInRange={calcTimeInRange(stats, scaleMax)}
      weeks={weeklyTimeInRange(stats, period.start, period.end, scaleMax)}
      // 低かった日の最低値は、スキャンも含めて選ぶ
      lows={lowDays(periodReadings, period.start, period.end)}
      // periodReadings は日時の順。期間に記録がなければ最終日の月
      links={detailLinks(c, periodSearch(c.req.url), periodReadings[0]?.date ?? period.end)}
      daysWithData={groupByDate(stats).size}
      hrefFor={daysHref(c)}
      startDate={startDateOf(c, period, dates)}
    />,
    { title: c.var.dictionary.dashboard.title },
  )
}
