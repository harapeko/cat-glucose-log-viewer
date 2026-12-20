import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { HYPO_THRESHOLD, TARGET_RANGE } from '../../shared/readings/bands'
import { smallButtonClass } from '../../shared/ui/buttons'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { MonthCalendarTable } from './MonthCalendarTable'
import type { DayRow, Figures } from './weeklySummary'

const navClass = css`
  display: inline-flex;
  gap: 6px;
`
const noteClass = css`
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
  @media print {
    font-size: 11px;
  }
`

type Props = {
  /** "2026-11" */
  month: string
  weeks: readonly (readonly (string | null)[])[]
  rows: readonly DayRow[]
  total: Figures
  prevHref: string
  nextHref: string
}

/** 月別サマリ: 週別サマリと同じ日ごとの値を、月のカレンダーに並べる */
export const MonthlySummaryPage = ({ month, weeks, rows, total, prevHref, nextHref }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.summary
  const text = (value: number | null) => (value === null ? dictionary.noValue : String(value))
  return (
    <>
      <PageHeader title={t.monthlyTitle} subtitle={dictionary.dates.month(month)}>
        <nav class={navClass} aria-label={t.monthNav}>
          <a href={prevHref} class={smallButtonClass}>
            {t.prevMonth}
          </a>
          <a href={nextHref} class={smallButtonClass}>
            {t.nextMonth}
          </a>
        </nav>
      </PageHeader>
      <Card
        note={t.monthTotal({
          days: rows.filter((r) => r.lowest !== null).length,
          average: text(total.average),
          inRange: total.inRange === null ? dictionary.noValue : dictionary.tir.percent(total.inRange),
          lowest: text(total.lowest),
          highest: text(total.highest),
          unit: dictionary.glucoseUnit,
        })}
      >
        <MonthCalendarTable weeks={weeks} rows={rows} />
        <p class={noteClass}>
          {t.monthNote({
            lowNote: dictionary.lowValueNote(TARGET_RANGE.low, HYPO_THRESHOLD),
            low: TARGET_RANGE.low,
            high: TARGET_RANGE.high,
            unit: dictionary.glucoseUnit,
            source: dictionary.guidelineSource,
          })}
        </p>
      </Card>
    </>
  )
}
