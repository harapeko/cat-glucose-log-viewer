import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { TARGET_RANGE } from '../../shared/readings/bands'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { Availability } from '../../shared/ui/Availability'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import type { TimeInRange, WeekTimeInRange } from './calcTimeInRange'
import { TirBars } from './TirBars'
import { WeeklyTirBars } from './WeeklyTirBars'

const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  @media print {
    gap: 8px;
  }
`
const targetClass = css`
  margin: 14px 0 0;
  font-weight: 700;
  text-align: center;
`

type Props = {
  period: Period
  result: TimeInRange
  /** 週ごとの割合 */
  weeks: readonly WeekTimeInRange[]
  daysWithData: number
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 目標範囲内であった時間: 期間の自動記録の、100 ずつの段ごとの割合 */
export const TimeInRangePage = ({ period, result, weeks, daysWithData, hrefFor, startDate }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.tir
  return (
    <>
      <PageHeader title={t.title} subtitle={dictionary.dates.range(period.start, period.end)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <div class={stackClass}>
        <Card note={t.note(dictionary.glucoseUnit)}>
          <TirBars result={result} />
          <p class={targetClass}>
            {t.target(
              dictionary.range.between(TARGET_RANGE.low, TARGET_RANGE.high),
              dictionary.glucoseUnit,
              dictionary.guidelineSource,
            )}
          </p>
          <Availability days={period.days} daysWithData={daysWithData} count={result.total} />
        </Card>
        <Card title={t.weeklyTitle} note={t.weeklyNote}>
          <WeeklyTirBars weeks={weeks} />
        </Card>
      </div>
    </>
  )
}
