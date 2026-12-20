import { css, cx } from 'hono/css'
import { Cloud } from './Banners'
import { Item, Sitting } from './Cat'
import type { CatName } from './coats'
import { FLOWER, YARN } from './items'

/** 絵の大きさ（ドット）。1ドットを4px で描く */
const SIZE = { width: 72, height: 34, scale: 4 }

/** ナビの行と重ならない幅の画面でだけ出す */
const sceneClass = css`
  position: absolute;
  right: 20px;
  bottom: 0;
  @media (max-width: 1000px) {
    display: none;
  }
`

/** ヘッダーの右の空いた所に、雲と、地面に座っているそのページの猫を置く */
export const HeaderScene = ({ cat }: { cat: CatName }) => (
  <svg
    class={cx(sceneClass, 'no-print')}
    width={SIZE.width * SIZE.scale}
    height={SIZE.height * SIZE.scale}
    viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <Cloud x={4} y={9} />
    <Cloud x={52} y={2} />
    <Item rows={FLOWER} x={10} y={SIZE.height - FLOWER.length} />
    <Item rows={YARN} x={30} y={SIZE.height - YARN.length} />
    <Sitting cat={cat} x={44} y={SIZE.height - 16} delay={0.6} />
    <Item rows={FLOWER} x={66} y={SIZE.height - FLOWER.length} />
  </svg>
)
