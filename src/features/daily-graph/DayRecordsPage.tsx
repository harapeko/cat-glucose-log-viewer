import { css } from 'hono/css'
import { periodLabel } from '../../shared/http/periodQuery'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { HYPO_THRESHOLD, TARGET_RANGE } from '../../shared/readings/bands'
import { noteText } from '../../shared/readings/note'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { Card } from '../../shared/ui/Card'
import { EmptyState } from '../../shared/ui/EmptyState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import { DailyChart } from './DailyChart'
import type { DayRecord } from './dayRecords'
import { hourlyExtremes } from './hourlyExtremes'
import { HourlyExtremesTable } from './HourlyExtremesTable'
import { type DailyView, ViewTabs } from './ViewTabs'

const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  @media print {
    gap: 6px;
  }
`
const memoClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 2px 14px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  font-size: 12px;
  & time {
    margin-right: 4px;
    color: var(--muted);
    font-variant-numeric: tabular-nums;
  }
  @media print {
    font-size: 10px;
  }
`
const emptyClass = css`
  margin: 0;
  color: var(--muted);
  font-size: 13px;
`
const noteClass = css`
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 13px;
  @media print {
    font-size: 11px;
  }
`

const DayCard = ({ day }: { day: DayRecord }) => {
  const dictionary = useDictionary()
  const t = dictionary.daily
  const dayLabel = dictionary.dates.day(day.date)
  const text = (v: number | null) => (v === null ? dictionary.noValue : String(v))
  return (
    <Card
      title={dayLabel}
      note={t.daySummary(text(day.average), text(day.lowest), text(day.highest), dictionary.glucoseUnit)}
    >
      {day.readings.length > 0 ? (
        <>
          <DailyChart readings={day.readings} notes={day.notes} />
          <HourlyExtremesTable dayLabel={dayLabel} hours={hourlyExtremes(day.readings)} />
        </>
      ) : (
        // 値のある記録がない日は、グラフの「記録はありません」がメモの一覧と食い違って見えるので、別の書き方にする
        <p class={emptyClass}>{t.noValues}</p>
      )}
      {day.notes.length > 0 && (
        <ul class={memoClass} aria-label={t.notesLabel}>
          {day.notes.map((n) => (
            <li>
              <time>{n.time}</time>
              {noteText(n, dictionary)}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

type Props = {
  period: Period
  days: readonly DayRecord[]
  /** 記録も値のない記録もなく、カードを省いた日の数 */
  omittedDays: number
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
  /** 「1日」「期間」のタブのリンク先 */
  hrefForView: (view: DailyView) => string
}

/** 日内グラフの「期間」。期間の日内グラフを1日1枚で並べる */
export const DayRecordsPage = ({ period, days, omittedDays, hrefFor, startDate, hrefForView }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.daily
  return (
    <>
      <PageHeader title={t.title} subtitle={periodLabel(period, dictionary)}>
        <ViewTabs current={2} hrefFor={hrefForView} />
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      {days.length === 0 ? (
        <EmptyState>{t.noRecordsPeriod}</EmptyState>
      ) : (
        <div class={stackClass}>
          {days.map((day) => (
            <DayCard day={day} />
          ))}
        </div>
      )}
      <p class={noteClass}>
        {t.periodNote(
          dictionary.lowValueNote(TARGET_RANGE.low, HYPO_THRESHOLD),
          dictionary.guidelineSource,
          omittedDays,
        )}
      </p>
    </>
  )
}
