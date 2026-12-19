import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import type { Frame } from './scale'

const svgClass = css`
  display: block;
  width: 100%;
  height: auto;
  font-family: var(--font);
  font-variant-numeric: tabular-nums;
  overflow: visible;
`

type Props = { frame: Frame; label: string; children: Child }

/** 幅いっぱいに伸び縮みする SVG。中の座標は frame の width × height で考える。 */
export const ChartSvg = ({ frame, label, children }: Props) => (
  <svg class={svgClass} viewBox={`0 0 ${frame.width} ${frame.height}`} role="img" aria-label={label}>
    {children}
  </svg>
)
