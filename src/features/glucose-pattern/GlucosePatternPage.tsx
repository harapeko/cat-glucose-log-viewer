import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { CareMark } from '../../shared/readings/care'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { Availability } from '../../shared/ui/Availability'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import { type HourStat, patternTop, type WeekPattern } from './hourlyPattern'
import { PatternChart } from './PatternChart'
import { PatternTable } from './PatternTable'
import { WeeklyPatterns } from './WeeklyPatterns'

const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  @media print {
    gap: 8px;
    /* 14日分が3週にまたがっても見出しと注記を同じ紙に収め、期間全体と週別の縮尺をそろえる。 */
    & svg {
      width: 92%;
      margin-inline: auto;
    }
  }
`
// 印刷では、週ごとのグラフを2枚目から始める。1枚目は期間全体のグラフと数値
const weeklyClass = css`
  @media print {
    break-before: page;
  }
`
const legendClass = css`
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
  @media print {
    font-size: 11px;
  }
`

type Props = {
  period: Period
  hours: readonly HourStat[]
  /** 週ごとの日内パターン */
  weeks: readonly WeekPattern[]
  marks: readonly CareMark[]
  daysWithData: number
  count: number
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 日内パターン: 期間の記録を1日の時刻に重ねたもの */
export const GlucosePatternPage = ({ period, hours, weeks, marks, daysWithData, count, hrefFor, startDate }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.pattern
  // 期間全体と週ごとのグラフで、縦軸の目盛りと縮尺をそろえる
  const top = patternTop(hours, weeks)
  return (
    <>
      <PageHeader title={t.title} subtitle={dictionary.dates.range(period.start, period.end)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <div class={stackClass}>
        <Card note={t.overlay}>
          <PatternChart hours={hours} marks={marks} top={top} />
          <p class={legendClass}>{t.legend(dictionary.guidelineSource)}</p>
          <Availability days={period.days} daysWithData={daysWithData} count={count} />
        </Card>
        <Card title={t.tableTitle} note={t.tableNote(dictionary.glucoseUnit)}>
          <PatternTable hours={hours} />
        </Card>
        <div class={weeklyClass} data-weekly-patterns>
          <Card allowPageBreak title={t.weeklyTitle} note={t.weeklyNote}>
            <WeeklyPatterns weeks={weeks} top={top} />
          </Card>
        </div>
      </div>
    </>
  )
}
