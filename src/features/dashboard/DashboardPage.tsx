import { css } from 'hono/css'
import { periodLabel } from '../../shared/http/periodQuery'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { statsReadingsOf } from '../../shared/readings/kind'
import type { Period, PeriodDays } from '../../shared/readings/period'
import type { Reading } from '../../shared/readings/types'
import { Availability } from '../../shared/ui/Availability'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import type { Slot } from '../average/averageBySlot'
import { SlotBarChart } from '../average/SlotBarChart'
import type { TimeInRange, WeekTimeInRange } from '../time-in-range/calcTimeInRange'
import { TirBars } from '../time-in-range/TirBars'
import { WeeklyTirBars } from '../time-in-range/WeeklyTirBars'
import { type DetailLink, DetailLinks } from './DetailLinks'
import { LowDaysCard } from './LowDaysCard'
import type { LowDay } from './lowDays'
import { SummaryStats } from './SummaryStats'

// リブレ期間のふりかえり。いちばん上に期間のまとめを横いっぱいに置き、
// 広い画面では、その下の左に目標範囲内であった時間と平均、右に低かった日とくわしく見るページへの入口を置く。
// 狭い画面（1列）では、範囲内 → 低かった日 → 平均 → 入口の順に並べ直す。印刷には使わない
const gridClass = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(240px, 320px);
  gap: var(--section-gap);
  @media screen and (max-width: 720px) {
    grid-template-columns: minmax(0, 1fr);
  }
`
const wideClass = css`
  grid-column: 1 / -1;
`
const columnClass = css`
  display: grid;
  align-content: start;
  gap: var(--section-gap);
  @media screen and (max-width: 720px) {
    display: contents;
  }
`
// 狭い画面で、左右の欄の中身を1列に並べ直す順
const orderClass = (n: number) => css`
  @media screen and (max-width: 720px) {
    order: ${n};
  }
`
const weeklyClass = css`
  margin: 16px 0 0;
`
const subheadClass = css`
  margin: 0 0 6px;
  color: var(--muted);
  font-size: 13px;
`

type Props = {
  period: Period
  /** 期間のすべての記録（自動記録とスキャン） */
  periodReadings: readonly Reading[]
  slots: readonly Slot[]
  timeInRange: TimeInRange
  /** 週（月〜日）ごとの目標範囲内の割合 */
  weeks: readonly WeekTimeInRange[]
  /** 最低値が目安の下限未満だった日 */
  lows: readonly LowDay[]
  /** くわしく見るページへの入口（今の期間を引き継ぐ） */
  links: readonly DetailLink[]
  daysWithData: number
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** ダッシュボード。選んだ期間（既定は最後の14日間）をまとめてふりかえる */
export const DashboardPage = (props: Props) => {
  const { period, periodReadings, slots, timeInRange, weeks, lows, links, daysWithData, hrefFor, startDate } = props
  const dictionary = useDictionary()
  const t = dictionary.dashboard
  return (
    <>
      <PageHeader title={t.title} subtitle={periodLabel(period, dictionary)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <div class={gridClass}>
        <div class={wideClass}>
          <Card title={t.summary}>
            <SummaryStats readings={periodReadings} timeInRange={timeInRange} />
            <Availability
              days={period.days}
              daysWithData={daysWithData}
              count={statsReadingsOf(periodReadings).length}
            />
          </Card>
        </div>
        <div class={columnClass}>
          <div class={orderClass(1)}>
            <Card title={dictionary.tir.title} note={dictionary.glucoseUnit}>
              <TirBars result={timeInRange} />
              <div class={weeklyClass}>
                <p class={subheadClass}>{t.weekly}</p>
                <WeeklyTirBars weeks={weeks} />
              </div>
            </Card>
          </div>
          <div class={orderClass(3)}>
            <Card title={t.slotTitle} note={t.slotNote}>
              <SlotBarChart slots={slots} compact />
            </Card>
          </div>
        </div>
        <div class={columnClass}>
          <div class={orderClass(2)}>
            <LowDaysCard days={lows} hasRecords={periodReadings.length > 0} />
          </div>
          <div class={orderClass(4)}>
            <DetailLinks links={links} />
          </div>
        </div>
      </div>
    </>
  )
}
