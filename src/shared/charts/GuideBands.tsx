import { useDictionary } from '../i18n/useDictionary'
import { HYPO_THRESHOLD, IDEAL_NADIR, TARGET_RANGE } from '../readings/bands'

type Props = {
  /** 値（mg/dL）を y 座標に変換する関数 */
  y: (value: number) => number
  x0: number
  x1: number
  /** 低血糖の線に「60 低血糖」と書くか（小さなグラフでは書かない） */
  label?: boolean
}

/**
 * 猫の目安を背景に描く。薄い緑 = 変動範囲の目安（80〜300）、濃い緑 = 理想的な最低値（80〜150）、
 * 赤い破線 = 明らかな低血糖（60未満）の境目。
 */
export const GuideBands = ({ y, x0, x1, label = true }: Props) => {
  const t = useDictionary().daily
  return (
    <g>
      <rect
        x={x0}
        y={y(TARGET_RANGE.high)}
        width={x1 - x0}
        height={y(TARGET_RANGE.low) - y(TARGET_RANGE.high)}
        fill="var(--target-fill)"
      />
      <rect
        x={x0}
        y={y(IDEAL_NADIR.high)}
        width={x1 - x0}
        height={y(IDEAL_NADIR.low) - y(IDEAL_NADIR.high)}
        fill="var(--ideal-fill)"
      />
      <line
        x1={x0}
        x2={x1}
        y1={y(HYPO_THRESHOLD)}
        y2={y(HYPO_THRESHOLD)}
        stroke="var(--band-hypo)"
        stroke-width="1.5"
        stroke-dasharray="6 4"
      />
      {label && (
        <text x={x1 - 4} y={y(HYPO_THRESHOLD) - 4} text-anchor="end" font-size="11" fill="var(--band-hypo)">
          {t.hypoLine(HYPO_THRESHOLD)}
        </text>
      )}
    </g>
  )
}
