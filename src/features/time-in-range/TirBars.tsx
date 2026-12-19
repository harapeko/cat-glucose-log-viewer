import { css } from 'hono/css'
import { stepColor } from '../../shared/charts/stepColor'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { stepLabel } from '../../shared/readings/bandLabel'
import { EmptyState } from '../../shared/ui/EmptyState'
import type { TimeInRange } from './calcTimeInRange'

// 段が7つ前後あるので、印刷では行の高さを詰めて A4 1枚に収める
const listClass = css`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 14px 12px;
  margin: 0;
  padding: 4px 0;
  @media print {
    gap: 4px 12px;
    padding: 0;
    line-height: 1.2;
  }
`
const labelClass = css`
  color: var(--muted);
  font-size: 13px;
  text-align: right;
  white-space: nowrap;
`
// 棒は SVG の長方形で描く（幅を style 属性で書くと CSP で止まる。SVG の属性なら書ける）
const trackClass = css`
  display: block;
  width: 100%;
  height: 26px;
  border-radius: 6px;
  background: var(--grid);
  @media print {
    height: 14px;
  }
`
const valueClass = css`
  min-width: 5.5em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`
const percentClass = css`
  font-size: 18px;
  font-weight: 700;
  @media print {
    font-size: 14px;
  }
`
const countClass = css`
  margin-left: 6px;
  color: var(--muted);
  font-size: 12px;
`

/** 100 ずつの段ごとの割合を横棒で並べる（上から高い順）。色は段ごと */
export const TirBars = ({ result }: { result: TimeInRange }) => {
  const dictionary = useDictionary()
  const t = dictionary.tir
  if (result.total === 0) return <EmptyState>{dictionary.daily.noRecordsPeriod}</EmptyState>
  return (
    <div class={listClass}>
      {result.steps.map(({ step, count, percent }) => (
        <>
          <span class={labelClass}>{stepLabel(step, dictionary)}</span>
          <svg class={trackClass} aria-hidden="true">
            <rect width={`${percent}%`} height="100%" rx="6" fill={stepColor(step)} />
          </svg>
          <span class={valueClass}>
            <span class={percentClass}>{t.percent(percent)}</span>
            <span class={countClass}>{t.count(count)}</span>
          </span>
        </>
      ))}
    </div>
  )
}
