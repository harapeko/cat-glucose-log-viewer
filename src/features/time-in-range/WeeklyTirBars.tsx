import { css } from 'hono/css'
import { stepColor } from '../../shared/charts/stepColor'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { stepLabel } from '../../shared/readings/bandLabel'
import type { WeekTimeInRange } from './calcTimeInRange'

const listClass = css`
  display: grid;
  grid-template-columns: max-content 1fr max-content;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  @media print {
    gap: 3px 10px;
    font-size: 11px;
  }
`
const labelClass = css`
  color: var(--muted);
  white-space: nowrap;
`
// 帯は SVG の長方形で描く（幅を style 属性で書くと CSP で止まる）
const barClass = css`
  display: block;
  width: 100%;
  height: 20px;
  border-radius: 4px;
  background: var(--grid);
  overflow: hidden;
  @media print {
    height: 12px;
  }
`
const legendClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 12px;
`
const swatchClass = css`
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 4px;
  vertical-align: -1px;
`

type Props = { weeks: readonly WeekTimeInRange[] }

/** 週の帯。左から低い順（60未満 → いちばん高い段）に、件数の割合の幅で並べる */
const WeekBar = ({ week }: { week: WeekTimeInRange }) => {
  const dictionary = useDictionary()
  const steps = week.steps.toReversed().filter((s) => s.count > 0)
  const widths = steps.map((s) => (s.count / week.total) * 100)
  return (
    <svg class={barClass} aria-hidden="true">
      {steps.map((s, i) => (
        <rect
          x={`${widths.slice(0, i).reduce((a, b) => a + b, 0)}%`}
          width={`${widths[i]}%`}
          height="100%"
          fill={stepColor(s.step)}
        >
          <title>{dictionary.tir.segment(stepLabel(s.step, dictionary), s.percent, s.count)}</title>
        </rect>
      ))}
    </svg>
  )
}

/**
 * 週ごとの割合の帯。段と色は期間全体の横棒と同じ 100 ずつの段で、左から低い順に並べ、80–300 の割合を添える
 */
export const WeeklyTirBars = ({ weeks }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.tir
  const order = weeks[0] ? weeks[0].steps.toReversed().map((s) => s.step) : []
  return (
    <>
      <div class={listClass} role="list" aria-label={t.weeklyTitle}>
        {weeks.map((week) => {
          const inRange = week.rows.find((r) => r.band === 'inRange')
          return (
            <>
              <div class={labelClass} role="listitem">
                {t.week(week.start, week.end)}
              </div>
              {week.total === 0 ? <div class={labelClass}>{t.noRecords}</div> : <WeekBar week={week} />}
              <div>{week.total === 0 ? '' : t.inRange(inRange?.percent ?? 0, week.total)}</div>
            </>
          )
        })}
      </div>
      <ul class={legendClass}>
        {order.map((step) => (
          <li>
            <svg class={swatchClass} aria-hidden="true">
              <rect width="100%" height="100%" rx="2" fill={stepColor(step)} />
            </svg>
            {stepLabel(step, dictionary)}
          </li>
        ))}
      </ul>
    </>
  )
}
