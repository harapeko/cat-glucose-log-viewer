import { css, cx } from 'hono/css'
import { Boxed, Face, Item, Part, Sitting, Sleeping } from './Cat'
import { COATS, type CatName } from './coats'
import { FISH, FLOWER, HEART, YARN } from './items'
import { firstClass, secondClass, strollClass } from './motion'
import { LEGS_A, LEGS_B, PAW, WALK } from './shapes'

// 横いっぱいの絵。幅が足りない画面では、猫を縮めずに左右を切る（slice）。空の色は、外枠のヘッダーの地がそのまま見える。

/** 猫が並ぶ幅（ドット）。4倍で、本文のいちばん広い幅（1000px）を覆う */
const WIDTH = 260

/** 野原の絵の大きさと、丘・草地の始まる高さ（ドット）。幅は、4倍で 2560px の画面まで覆う */
const LAND = { width: 640, height: 56, hill: 30, grass: 43 }
/** 猫が並ぶ所の左のはし */
const CATS_LEFT = (LAND.width - WIDTH) / 2

const bannerClass = css`
  display: block;
  width: 100%;
  height: 224px;
  @media (max-width: 640px) {
    height: 168px;
  }
`
/** 花は21ドットおき、雲は80ドットおき。そろって見えないよう、1つごとに上下させる */
const FLOWERS = Array.from({ length: 30 }, (_, i) => ({ x: 8 + i * 21, y: i % 2 === 0 ? 48 : 52 }))
const CLOUDS = Array.from({ length: 8 }, (_, i) => ({ x: 22 + i * 80, y: [10, 3, 14][i % 3] ?? 0 }))

/** 丘のふち。ゆるい波を1ドットずつの段にする */
const hillTop = (x: number) => Math.floor(LAND.hill + 4 * Math.sin(x / 17) + 3 * Math.sin(x / 7.3 + 1))
const hill = `M0 ${LAND.height}${Array.from({ length: LAND.width }, (_, x) => `V${hillTop(x)}h1`).join('')}V${LAND.height}z`

/** 草のふちで、4ドットおきに下がる所（theme.ts の --ground と同じ形） */
const tufts = Array.from({ length: Math.ceil(LAND.width / 6) }, (_, i) => `M${i * 6} ${LAND.grass + 1}h2v1h-2z`).join(
  '',
)

/** 小さな雲 */
export const Cloud = ({ x, y }: { x: number; y: number }) => (
  <path fill="#ffffff" d={`M${x + 3} ${y}h6v1h3v1h2v1h-14v-1h1v-1h2z`} />
)

const Landscape = () => (
  <>
    {CLOUDS.map((place) => (
      <Cloud {...place} />
    ))}
    <path fill="#dcedd3" d={hill} />
    <rect y={LAND.grass} width={LAND.width} height={LAND.height - LAND.grass} fill="var(--grass)" />
    <path fill="var(--grass-dark)" d={`M0 ${LAND.grass}h${LAND.width}v1h-${LAND.width}z${tufts}`} />
    {FLOWERS.map((place) => (
      <Item rows={FLOWER} {...place} />
    ))}
  </>
)

/** 手前を歩いて横切る猫 */
const Walking = () => (
  <g class={strollClass}>
    <Part rows={WALK} cat="mike" y={40} />
    <g class={firstClass(0.6)}>
      <Part rows={LEGS_A} cat="mike" y={50} />
    </g>
    <g class={secondClass(0.6)}>
      <Part rows={LEGS_B} cat="mike" y={50} />
    </g>
    <Face cat="mike" x={10} y={36} />
  </g>
)

/** 猫のいる野原。README の見出しの絵と同じ顔ぶれ */
export const CatBanner = () => (
  <svg
    class={cx(bannerClass, 'no-print')}
    viewBox={`0 0 ${LAND.width} ${LAND.height}`}
    preserveAspectRatio="xMidYMax slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <Landscape />
    <g transform={`translate(${CATS_LEFT} 0)`}>
      <Sitting cat="chatora" x={14} y={27} delay={0.4} />
      <Item rows={YARN} x={38} y={37} />
      <Sleeping cat="saba" x={58} y={33} delay={0.5} />
      <Boxed cat="hachiware" x={92} y={27} delay={2} />
      <Sitting cat="kuro" x={120} y={27} delay={1.1} />
      <Item rows={FISH} x={141} y={39} />
      <Item rows={HEART} x={160} y={19} />
      <Item rows={HEART} x={165} y={16} />
      <Sitting cat="cream" x={156} y={27} delay={0.8} smile />
      <Sitting cat="siam" x={188} y={27} delay={3.1} />
      <Sleeping cat="shiro" x={222} y={33} delay={1.7} />
      <Walking />
    </g>
  </svg>
)

const peekClass = css`
  display: block;
  width: 100%;
  height: 44px;
  @media (max-width: 640px) {
    height: 33px;
  }
`
/** のぞく猫の間隔と、左のはしの空き（ドット） */
const PEEK = { gap: 32, start: 11 }

/** 下のふちに手をかけて、のぞいている猫たち。すぐ下に色のついた面を置いて使う */
export const PeekingCats = () => (
  <svg
    class={cx(peekClass, 'no-print')}
    viewBox={`0 0 ${WIDTH} 11`}
    preserveAspectRatio="xMidYMax slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    {(Object.keys(COATS) as CatName[]).map((cat, i) => {
      const x = PEEK.start + i * PEEK.gap
      return (
        <>
          <Face cat={cat} x={x} y={1} delay={i * 0.7} />
          <Part rows={PAW} cat={cat} x={x - 2} y={8} />
          <Part rows={PAW} cat={cat} x={x + 12} y={8} />
        </>
      )
    })}
  </svg>
)
