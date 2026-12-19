import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { LowValue } from '../../shared/ui/LowValue'
import type { HourExtremes } from './hourlyExtremes'

// スマホでは表だけを横にスクロールさせる。印刷ではスクロールできないので付けない
// 表の列を、日内グラフの時間の軸（左の余白 46・右の余白 14、幅 760 のうち）にそろえる
const scrollClass = css`
  margin-top: 6px;
  padding-right: calc(14 / 760 * 100%);
  @media screen {
    max-width: 100%;
    overflow-x: auto;
  }
`
const tableClass = css`
  width: 100%;
  table-layout: fixed;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  & th,
  & td {
    padding: 2px 0;
    border-bottom: 1px solid var(--line);
    text-align: center;
  }
  & th {
    color: var(--muted);
    font-weight: 400;
  }
  & thead th:first-child,
  & th[scope='row'] {
    width: calc(46 / (760 - 14) * 100%);
    text-align: left;
  }
  @media screen and (max-width: 720px) {
    min-width: 640px;
  }
  @media print {
    font-size: 9px;
    & th,
    & td {
      padding: 0;
    }
  }
`
const Cell = ({ value }: { value: number | null }) => <td>{value !== null && <LowValue value={value} />}</td>

/** 1時間ごとの最高と最低（00時台〜23時台） */
export const HourlyExtremesTable = ({ dayLabel, hours }: { dayLabel: string; hours: readonly HourExtremes[] }) => {
  const t = useDictionary().daily.hourly
  return (
    <div class={scrollClass} data-scroll-table="" role="group" aria-label={`${dayLabel} ${t.label}`}>
      <table class={tableClass} aria-label={t.label}>
        <thead>
          <tr>
            <th scope="col" />
            {hours.map((h) => (
              <th scope="col">{String(h.hour).padStart(2, '0')}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{t.highest}</th>
            {hours.map((h) => (
              <Cell value={h.highest} />
            ))}
          </tr>
          <tr>
            <th scope="row">{t.lowest}</th>
            {hours.map((h) => (
              <Cell value={h.lowest} />
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
