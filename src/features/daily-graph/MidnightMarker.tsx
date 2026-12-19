import { useDictionary } from '../../shared/i18n/useDictionary'

type Props = {
  /** 日付が変わる位置の x 座標 */
  x: number
  /** 描画領域の下端と上端の y 座標 */
  y0: number
  y1: number
  /** 変わったあとの日付（YYYY-MM-DD） */
  date: string
}

/** 日をまたいで表示するときの、日付の変わり目の線と日付 */
export const MidnightMarker = ({ x, y0, y1, date }: Props) => (
  <g>
    <line x1={x} x2={x} y1={y0} y2={y1} stroke="var(--muted)" stroke-width="1" stroke-dasharray="2 4" />
    <text x={x + 4} y={y1 + 12} font-size="12" fill="var(--muted)">
      {useDictionary().dates.monthDay(date)}
    </text>
  </g>
)
