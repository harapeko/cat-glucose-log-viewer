import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { LowValue } from '../../shared/ui/LowValue'
import { DaySparkline } from './DaySparkline'
import type { DayRow, Figures, WeekGroup } from './weeklySummary'

// スマホでは表だけを横にスクロールさせ、ページ全体は横にはみ出させない
const scrollClass = css`
  max-width: 100%;
  overflow-x: auto;
`
const tableClass = css`
  width: 100%;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  & th,
  & td {
    padding: 4px 6px;
    border-bottom: 1px solid var(--line);
    text-align: right;
    white-space: nowrap;
    vertical-align: middle;
  }
  & th[scope='col'] {
    color: var(--muted);
    font-size: 12px;
    font-weight: 400;
  }
  & .day,
  & .times {
    text-align: left;
  }
  /* グラフの幅を決めて、高さ（幅に比例する）が行ごとに伸びすぎないようにする */
  & .chart {
    width: 320px;
    min-width: 180px;
    padding: 2px 4px;
  }
  & .week th {
    padding-top: 10px;
    text-align: left;
    font-size: 13px;
  }
  & .total td {
    background: var(--accent-soft);
    font-weight: 700;
  }
  & .times {
    white-space: normal;
    font-size: 12px;
  }
  @media print {
    font-size: 11px;
    & th,
    & td {
      padding: 1px 4px;
    }
    & .week th {
      padding-top: 4px;
    }
    /* 14日が3つの週に分かれても A4 1枚に収まる高さにする */
    & .chart {
      width: 220px;
      padding: 1px 4px;
    }
  }
`
const FigureCells = ({ f }: { f: Figures }) => {
  const dictionary = useDictionary()
  const text = (value: number | null) => (value === null ? dictionary.noValue : String(value))
  return (
    <>
      <td>{text(f.average)}</td>
      <td>{f.inRange === null ? dictionary.noValue : dictionary.tir.percent(f.inRange)}</td>
      {/* 最低値。低めの値には色と印を付ける */}
      <td>{f.lowest === null ? dictionary.noValue : <LowValue value={f.lowest} />}</td>
      <td>{text(f.highest)}</td>
    </>
  )
}

const DayLine = ({ day, yMax }: { day: DayRow; yMax: number }) => {
  const dictionary = useDictionary()
  const t = dictionary.summary
  return (
    <tr>
      <td class="day">{dictionary.dates.shortDay(day.date)}</td>
      <td class="chart">
        <DaySparkline day={day} yMax={yMax} />
      </td>
      <FigureCells f={day} />
      <td>{t.meals(day.mealTimes.length)}</td>
      <td class="times">{day.insulinTimes.length === 0 ? dictionary.noValue : t.times(day.insulinTimes)}</td>
    </tr>
  )
}

/** 見出しの列（辞書の summary.head のキー）と、列の種類 */
const HEAD = [
  { key: 'day', cls: 'day' },
  { key: 'chart', cls: 'chart' },
  { key: 'average' },
  { key: 'inRange' },
  { key: 'lowest' },
  { key: 'highest' },
  { key: 'meals' },
  { key: 'insulin', cls: 'times' },
] as const

type Props = {
  weeks: readonly WeekGroup[]
  yMax: number
}

/** 1日1行の一覧。週ごとに見出しと、週のまとめの行を付ける */
export const WeeklyTable = ({ weeks, yMax }: Props) => {
  const t = useDictionary().summary
  return (
    <div class={scrollClass} data-scroll-table="" role="group" aria-label={t.weeklyTitle}>
      <table class={tableClass}>
        <thead>
          <tr>
            {HEAD.map((cell) => (
              <th scope="col" class={'cls' in cell ? cell.cls : undefined}>
                {t.head[cell.key]}
              </th>
            ))}
          </tr>
        </thead>
        {weeks.map((week) => (
          <tbody>
            <tr class="week">
              <th colspan={8} scope="rowgroup">
                {t.weekHeading(week.start, week.end)}
              </th>
            </tr>
            {week.days.map((day) => (
              <DayLine day={day} yMax={yMax} />
            ))}
            <tr class="total">
              <td class="day">{t.weekTotal}</td>
              <td class="chart" />
              <FigureCells f={week} />
              <td>{t.meals(week.days.reduce((n, d) => n + d.mealTimes.length, 0))}</td>
              <td class="times" />
            </tr>
          </tbody>
        ))}
      </table>
    </div>
  )
}
