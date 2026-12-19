import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { WeekPattern } from './hourlyPattern'
import { PatternChart } from './PatternChart'

const listClass = css`
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  @media print {
    display: block;
    & > li + li {
      margin-top: 4px;
    }
  }
`
const itemClass = css`
  break-inside: avoid;
`
const labelClass = css`
  margin: 0 0 2px;
  color: var(--muted);
  font-size: 13px;
  @media print {
    font-size: 11px;
  }
`

/** 週ごとの日内パターン。縦軸は期間全体のグラフと同じ目盛り・縮尺（top）にし、古い週から縦に並べる */
export const WeeklyPatterns = ({ weeks, top }: { weeks: readonly WeekPattern[]; top: number }) => {
  const t = useDictionary().pattern
  return (
    <ul class={listClass} aria-label={t.weeklyTitle}>
      {weeks.map((week) => (
        <li class={itemClass}>
          <p class={labelClass}>{t.week(week.start, week.end, week.count)}</p>
          {week.count > 0 && <PatternChart hours={week.hours} size="week" top={top} />}
        </li>
      ))}
    </ul>
  )
}
