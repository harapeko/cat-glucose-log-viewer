import { css } from 'hono/css'
import { periodLabel } from '../../shared/http/periodQuery'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { Period, PeriodDays } from '../../shared/readings/period'
import { type HistoryEntry, NEAREST_AUTO_MINUTES } from '../../shared/readings/timeline'
import { Card } from '../../shared/ui/Card'
import { EmptyState } from '../../shared/ui/EmptyState'
import { PageHeader } from '../../shared/ui/PageHeader'
import { PeriodTabs } from '../../shared/ui/PeriodTabs'
import type { StartDate } from '../../shared/ui/StartDateForm'
import { EXAMPLES_PATH } from '../import/paths'
import { HistoryTable } from './HistoryTable'

const daysClass = css`
  display: grid;
  gap: var(--section-gap);
`
// この件数を超える日だけ、幅に合わせて隣の列に続ける（少ない行を何列にも散らさない）
const ONE_COLUMN_MAX_ROWS = 12

const sourceClass = css`
  margin: 0 0 12px;
  color: var(--muted);
  font-size: 13px;
`
const dayLinkClass = css`
  font-size: 13px;
`

type Props = {
  period: Period
  /** 日付の古い順に並んだ、日ごとの履歴の行（自動記録と、インスリン・食事・メモ） */
  days: [date: string, entries: HistoryEntry[]][]
  /** その日の自動記録の平均。自動記録がなければ null */
  averageOf: (date: string) => number | null
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 1日分の履歴。件数は行の数、平均はその日の15分ごとの自動記録から */
const DayCard = ({ date, entries, average }: { date: string; entries: HistoryEntry[]; average: number | null }) => {
  const dictionary = useDictionary()
  const t = dictionary.history
  const notes = entries.filter((e) => e.note !== undefined).length
  return (
    <Card
      title={dictionary.dates.day(date)}
      note={
        <>
          {t.summary(
            entries.length - notes,
            notes,
            average === null ? dictionary.noValue : `${average} ${dictionary.glucoseUnit}`,
          )}
          {t.linkSeparator}
          <a class={dayLinkClass} href={`/daily?date=${date}`}>
            {t.graphLink}
          </a>
        </>
      }
    >
      <HistoryTable readings={entries} flow={entries.length > ONE_COLUMN_MAX_ROWS} />
    </Card>
  )
}

/** 履歴: 15分ごとの自動記録と、インスリン・食事・メモの一覧 */
export const HistoryPage = ({ period, days, averageOf, hrefFor, startDate }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.history
  return (
    <>
      <PageHeader title={t.title} subtitle={periodLabel(period, dictionary)}>
        <PeriodTabs current={period.option} hrefFor={hrefFor} startDate={startDate} />
      </PageHeader>
      <p class={sourceClass}>
        {t.source(NEAREST_AUTO_MINUTES)}{' '}
        <a class="no-print" href={EXAMPLES_PATH}>
          {dictionary.importCsv.examples.title}
        </a>
      </p>
      {days.length === 0 ? (
        <Card>
          <EmptyState>{dictionary.daily.noRecordsPeriod}</EmptyState>
        </Card>
      ) : (
        <div class={daysClass}>
          {days.map(([date, entries]) => (
            <DayCard date={date} entries={entries} average={averageOf(date)} />
          ))}
        </div>
      )}
    </>
  )
}
