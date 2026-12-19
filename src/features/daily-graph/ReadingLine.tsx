import { gapsBetween } from '../../shared/charts/segments'
import type { Reading } from '../../shared/readings/types'

type Point = { cx: number; cy: number }

type Props = {
  /** 間が空きすぎたところで区切った記録 */
  segments: readonly (readonly Reading[])[]
  at: (r: Reading) => Point
}

/**
 * 記録を結ぶ線。区切りの中は実線、区切りと区切りのあいだ（記録がない時間）は細い点線でつなぐ。
 * 点線の区間は値が分からないので、実線と見分けられるようにする
 */
export const ReadingLine = ({ segments, at }: Props) => (
  <>
    {gapsBetween(segments).map(([from, to]) => (
      <line
        x1={at(from).cx}
        y1={at(from).cy}
        x2={at(to).cx}
        y2={at(to).cy}
        stroke="var(--muted)"
        stroke-width="1.5"
        stroke-dasharray="1 5"
        stroke-linecap="round"
        data-gap="true"
      />
    ))}
    {segments.map((segment) => (
      <polyline
        points={segment.map((r) => `${at(r).cx},${at(r).cy}`).join(' ')}
        fill="none"
        stroke="var(--ink)"
        stroke-width="2.5"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    ))}
  </>
)
