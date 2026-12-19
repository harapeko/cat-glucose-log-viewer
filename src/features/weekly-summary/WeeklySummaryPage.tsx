import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { HYPO_THRESHOLD, TARGET_RANGE } from '../../shared/readings/bands'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { Card } from '../../shared/ui/Card'
import { EmptyState } from '../../shared/ui/EmptyState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import type { WeekGroup } from './weeklySummary'
import { WeeklyTable } from './WeeklyTable'

const noteClass = css`
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
  @media print {
    margin-top: 4px;
    font-size: 11px;
  }
`

type Props = {
  period: Period
  weeks: readonly WeekGroup[]
  yMax: number
  /** 記録も値のない記録もなく、行を省いた日の数 */
  omittedDays: number
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 週別サマリ: 1日1行の一覧を、週ごとにまとめる */
export const WeeklySummaryPage = ({ period, weeks, yMax, omittedDays, hrefFor, startDate }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.summary
  return (
    <>
      <PageHeader title={t.weeklyTitle} subtitle={dictionary.dates.range(period.start, period.end)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <Card note={t.weeklyNote}>
        {weeks.length === 0 ? (
          <EmptyState>{dictionary.daily.noRecordsPeriod}</EmptyState>
        ) : (
          <WeeklyTable weeks={weeks} yMax={yMax} />
        )}
        <p class={noteClass}>
          {t.footnote({
            low: TARGET_RANGE.low,
            high: TARGET_RANGE.high,
            unit: dictionary.glucoseUnit,
            lowNote: dictionary.lowValueNote(TARGET_RANGE.low, HYPO_THRESHOLD),
            source: dictionary.guidelineSource,
            omitted: omittedDays,
          })}
        </p>
      </Card>
    </>
  )
}
