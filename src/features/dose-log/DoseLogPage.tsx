import { css, cx } from 'hono/css'
import { periodLabel } from '../../shared/http/periodQuery'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { Card } from '../../shared/ui/Card'
import { EmptyState } from '../../shared/ui/EmptyState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import { EXAMPLES_PATH } from '../import/paths'
import { BEFORE_MINUTES, type DoseDay, EVENING_FROM, LOWEST_FROM_MINUTES, MEAL_LOOKBACK_MINUTES } from './doseLog'
import { DoseLogTable } from './DoseLogTable'

const noteClass = css`
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
  @media print {
    font-size: 11px;
  }
`
const MINUTES_PER_HOUR = 60

type Props = {
  period: Period
  days: readonly DoseDay[]
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 投与と食事の記録（1日1行） */
export const DoseLogPage = ({ period, days, hrefFor, startDate }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.doses
  return (
    <>
      <PageHeader title={t.title} subtitle={periodLabel(period, dictionary)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <Card allowPageBreak>
        {days.length === 0 ? <EmptyState>{t.empty}</EmptyState> : <DoseLogTable days={days} />}
        <p class={noteClass}>
          {t.note({
            eveningHour: Number(EVENING_FROM.slice(0, 2)),
            lookbackHours: MEAL_LOOKBACK_MINUTES / MINUTES_PER_HOUR,
            lowestFromHours: LOWEST_FROM_MINUTES / MINUTES_PER_HOUR,
            beforeMinutes: BEFORE_MINUTES,
            unit: dictionary.glucoseUnit,
          })}
        </p>
        <p class={cx(noteClass, 'no-print')}>
          <a href={EXAMPLES_PATH}>{dictionary.importCsv.examples.title}</a>
        </p>
      </Card>
    </>
  )
}
