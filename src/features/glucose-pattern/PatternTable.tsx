import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { TableRows } from '../../shared/ui/TableRows'
import type { HourStat } from './hourlyPattern'

// 2つの表（0〜11時台・12〜23時台）は、それぞれ中身の幅にして左に寄せ、表と表のあいだを広くあける。
// 表の中の列どうしより、表と表のあいだを大きくして、左右の表のまとまりが分かるようにする
const gridClass = css`
  display: grid;
  grid-template-columns: repeat(2, max-content);
  justify-content: start;
  gap: 0 80px;
  @media screen and (max-width: 720px) {
    grid-template-columns: max-content;
  }
  @media print {
    column-gap: 56px;
  }
`
// 列の幅は中身に合わせて決め、4列とも同じ幅にする（時刻だけが広く見えないように。数値の位置もそろう）
const tableClass = css`
  width: 17.6em;
  table-layout: fixed;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  & th,
  & td {
    padding: 3px 6px;
    border-bottom: 1px solid var(--line);
    text-align: right;
    white-space: nowrap;
  }
  & th:first-child,
  & td:first-child {
    text-align: left;
  }
  & th {
    color: var(--muted);
    font-size: 12px;
    font-weight: 400;
  }
  @media print {
    font-size: 11px;
    & th,
    & td {
      padding: 1px 4px;
    }
  }
`
// 列の幅はクラスで付ける（style 属性は CSP で止まる）
const colClass = css`
  width: 4.4em;
`
const COLUMNS = 4

/** 時刻ごとの数値（mg/dL）。中央値・最低・最高。0〜11時台と12〜23時台の2つの表に分ける */
export const PatternTable = ({ hours }: { hours: readonly HourStat[] }) => {
  const dictionary = useDictionary()
  const t = dictionary.pattern
  const rowOf = (h: HourStat) =>
    h.quantiles === null
      ? [t.hour(h.hour), dictionary.noValue, dictionary.noValue, dictionary.noValue]
      : [t.hour(h.hour), String(Math.round(h.quantiles.p50)), String(h.low), String(h.high)]
  return (
    <div class={gridClass}>
      {[hours.slice(0, 12), hours.slice(12)].map((half) => (
        <table class={tableClass}>
          <colgroup>
            {Array.from({ length: COLUMNS }, () => (
              <col class={colClass} />
            ))}
          </colgroup>
          <TableRows head={t.head} rows={half.map(rowOf)} />
        </table>
      ))}
    </div>
  )
}
