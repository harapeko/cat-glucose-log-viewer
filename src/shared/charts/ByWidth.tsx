import { css } from 'hono/css'
import type { Child } from 'hono/jsx'

// 幅 760 のグラフを 560px に縮めると、いちばん小さい文字（11）が約 8px になる。それより狭い所は narrow に替える。
// 画面の幅ではなく、グラフを置く所の幅で決める。印刷では、いつも wide を使う
const boxClass = css`
  container-type: inline-size;
`
const wideClass = css`
  @media screen {
    @container (max-width: 560px) {
      display: none;
    }
  }
`
const narrowClass = css`
  display: none;
  @media screen {
    @container (max-width: 560px) {
      display: block;
    }
  }
`

type Props = {
  /** 広い画面と印刷のグラフ */
  wide: Child
  /** スマホの幅のグラフ。縮めても文字を読めるよう、座標の幅を狭くして描く（NARROW_WIDTH） */
  narrow: Child
}

/**
 * グラフを2つの形で描いておき、置く所の幅に合う方だけを見せる。
 * SVG の文字はグラフと一緒に縮むので、1つの形では、広い画面とスマホの両方で読める大きさにならない
 */
export const ByWidth = ({ wide, narrow }: Props) => (
  <div class={boxClass}>
    <div class={wideClass} data-chart="wide">
      {wide}
    </div>
    <div class={narrowClass} data-chart="narrow">
      {narrow}
    </div>
  </div>
)
