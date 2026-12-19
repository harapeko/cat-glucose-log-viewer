import { css } from 'hono/css'
import type { Child } from 'hono/jsx'

const statClass = css`
  display: flex;
  flex-direction: column;
  gap: 2px;
`
const labelClass = css`
  color: var(--muted);
  font-size: 13px;
`
const valueClass = css`
  font-size: 26px;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  @media print {
    font-size: 18px;
  }
`
const unitClass = css`
  margin-left: 3px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 400;
`

type Props = { label: string; value: Child; unit?: string }

/** ラベル付きの大きな数値1つ */
export const Stat = ({ label, value, unit }: Props) => (
  <div class={statClass}>
    <span class={labelClass}>{label}</span>
    <span class={valueClass}>
      {value}
      {unit && <span class={unitClass}>{unit}</span>}
    </span>
  </div>
)
