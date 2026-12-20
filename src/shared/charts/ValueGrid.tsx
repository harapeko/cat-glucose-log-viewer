/** 単位の文字（11px の mg/dL）の幅。左の余白が狭いグラフで、外にはみ出さないようにする */
const UNIT_WIDTH = 38

type Props = {
  /** 線を引く値の一覧 */
  values: number[]
  /** 値を y 座標に変換する関数 */
  y: (value: number) => number
  x0: number
  x1: number
  /** 単位の表示（例: mg/dL）。省略すると出さない */
  unit?: string
}

/** 横向きの目盛り線と、左側の数値ラベル */
export const ValueGrid = ({ values, y, x0, x1, unit }: Props) => (
  <g>
    {values.map((v) => (
      <g>
        <line x1={x0} x2={x1} y1={y(v)} y2={y(v)} stroke="var(--grid)" stroke-width="1" />
        <text x={x0 - 8} y={y(v) + 4} text-anchor="end" font-size="12" fill="var(--muted)">
          {v}
        </text>
      </g>
    ))}
    {unit && (
      <text
        x={Math.max(x0 - 8, UNIT_WIDTH)}
        y={y(values.at(-1) ?? 0) - 12}
        text-anchor="end"
        font-size="11"
        fill="var(--muted)"
      >
        {unit}
      </text>
    )}
  </g>
)
