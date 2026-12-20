import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { LowValue } from '../../shared/ui/LowValue'
import type { DayRow } from './weeklySummary'

// スマホでは表だけを横にスクロールさせる。印刷ではスクロールできないので付けない
const scrollClass = css`
  @media screen {
    max-width: 100%;
    overflow-x: auto;
  }
`
const tableClass = css`
  width: 100%;
  table-layout: fixed;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  & th {
    padding: 4px;
    color: var(--muted);
    font-weight: 400;
  }
  & td {
    height: 92px;
    padding: 4px 6px;
    border: 1px solid var(--line);
    vertical-align: top;
  }
  & td.out {
    background: var(--shade);
  }
  & .day {
    color: var(--muted);
    font-size: 11px;
  }
  & .avg {
    font-size: 18px;
    font-weight: 700;
    line-height: 1.2;
  }
  & .sub {
    color: var(--muted);
    font-size: 11px;
    line-height: 1.4;
  }
  @media screen and (max-width: 720px) {
    min-width: 560px;
  }
  @media print {
    font-size: 10px;
    & td {
      height: 112px;
    }
  }
`
const DayCell = ({ date, row }: { date: string; row: DayRow | undefined }) => {
  const dictionary = useDictionary()
  const t = dictionary.summary
  return (
    <td>
      <div class="day">{Number(date.slice(8))}</div>
      {row && (
        <>
          <div class="avg">{row.average ?? dictionary.noValue}</div>
          {row.lowest !== null && row.highest !== null && (
            <div class="sub">
              <LowValue value={row.lowest} />
              {t.to}
              {row.highest}
            </div>
          )}
          <div class="sub">{t.counts(row.mealTimes.length, row.insulinTimes.length)}</div>
        </>
      )}
    </td>
  )
}

type Props = {
  weeks: readonly (readonly (string | null)[])[]
  rows: readonly DayRow[]
}

/** 月のカレンダー（月曜始まり）。記録がある日に、平均・最低〜最高・食事とインスリンの回数を書く */
export const MonthCalendarTable = ({ weeks, rows }: Props) => {
  const t = useDictionary().summary
  const byDate = new Map(rows.map((r) => [r.date, r]))
  return (
    <div class={scrollClass} data-scroll-table="" role="group" aria-label={t.calendar}>
      <table class={tableClass} aria-label={t.calendar}>
        <thead>
          <tr>
            {t.weekdays.map((w) => (
              <th scope="col">{w}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr>
              {week.map((date) =>
                date === null ? <td class="out" /> : <DayCell date={date} row={byDate.get(date)} />,
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
