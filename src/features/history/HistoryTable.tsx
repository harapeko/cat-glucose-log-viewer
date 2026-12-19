import { css, cx } from 'hono/css'
import { BAND_COLORS } from '../../shared/charts/bandColor'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { type BandKey, bandOf } from '../../shared/readings/bands'
import { noteText } from '../../shared/readings/note'
import type { HistoryEntry } from '../../shared/readings/timeline'

const listClass = css`
  max-width: 560px;
  margin: 0;
  padding: 0;
  list-style: none;
`
// 行が多い日は、幅に合わせて列を増やす。上から下へ読み、続きを隣の列に置く（狭い画面では1列のまま）
const flowColumnsClass = css`
  max-width: none;
  columns: 17em;
  column-gap: 28px;
  & > li {
    break-inside: avoid;
  }
`
const rowClass = css`
  display: grid;
  grid-template-columns: 3.2em 6.6em minmax(0, 1fr);
  align-items: baseline;
  gap: 8px;
  padding: 5px 2px;
  border-bottom: 1px solid var(--grid);
  font-variant-numeric: tabular-nums;
  @media print {
    padding: 1px 2px;
    font-size: 12px;
    line-height: 1.35;
    break-inside: avoid;
  }
`
const timeClass = css`
  color: var(--muted);
`
const valueClass = css`
  font-weight: 700;
  text-align: right;
  white-space: nowrap;
`
const dotClass = css`
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-right: 6px;
  border-radius: 50%;
  vertical-align: 1px;
`
const unitClass = css`
  margin-left: 2px;
  color: var(--muted);
  font-size: 11px;
  font-weight: 400;
`
const memoClass = css`
  color: var(--accent);
  font-size: 13px;
  overflow-wrap: anywhere;
`

const noValueClass = css`
  color: var(--muted);
  font-weight: 400;
`
/** 値の点の色。クラスで付ける（style 属性は CSP で止まる） */
const DOT_COLORS = Object.fromEntries(
  (Object.keys(BAND_COLORS) as BandKey[]).map((key) => [
    key,
    css`
      background: ${BAND_COLORS[key]};
    `,
  ]),
) as Record<BandKey, Promise<string>>

/** 値の欄。自動記録の値か、近い自動記録の値。見つからなかった行は「—」にする */
const ValueCell = ({ value, valueTime }: { value: number | undefined; valueTime: string | undefined }) => {
  const dictionary = useDictionary()
  return value === undefined ? (
    <span class={cx(valueClass, noValueClass)}>{dictionary.noValue}</span>
  ) : (
    <span class={valueClass} title={valueTime && dictionary.history.valueFrom(valueTime)}>
      <span class={cx(dotClass, DOT_COLORS[bandOf(value)])} />
      {value}
      <span class={unitClass}>{dictionary.glucoseUnit}</span>
    </span>
  )
}

type Props = {
  /** 1日分の履歴の行（15分ごとの自動記録と、インスリン・食事・メモ。古い順）。古い時刻が上になるよう、そのままの順に縦一列に並べる */
  readings: readonly HistoryEntry[]
} & Layout

/** 一覧の並べ方 */
type Layout = {
  /** 広い欄に置くとき（履歴のページ）、行が多い日は true。幅に合わせて隣の列に続ける */
  flow?: boolean
}

/** 並べ方に合わせた ul の class と、テストで並べ方を確かめるための data 属性 */
const listAttributes = ({ flow }: Layout) => ({
  class: cx(listClass, flow && flowColumnsClass),
  'data-flow': flow ? 'columns' : undefined,
})

/** 1日分の記録の一覧（時刻・値・インスリンと食事とメモ）。時刻の連続が追いやすいよう、上から下へ縦に読む（行が多い日だけ隣の列に続ける） */
export const HistoryTable = ({ readings, ...layout }: Props) => {
  const dictionary = useDictionary()
  return (
    <ul {...listAttributes(layout)}>
      {readings.map((r) => (
        <li class={rowClass}>
          <span class={timeClass}>{r.time}</span>
          <ValueCell value={r.value} valueTime={r.valueTime} />
          <span class={memoClass}>{r.note ? noteText(r.note, dictionary) : ''}</span>
        </li>
      ))}
    </ul>
  )
}
