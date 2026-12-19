import { css, cx } from 'hono/css'
import { Boxed, Face, Item, Part, Sitting, Sleeping } from './Cat'
import { COATS, type CatName } from './coats'
import { FISH, FLOWER, HEART, YARN } from './items'
import { firstClass, secondClass, strollClass } from './motion'
import { LEGS_A, LEGS_B, PAW, WALK } from './shapes'

// 横いっぱいの絵。幅が足りない画面では、猫を縮めずに左右を切る（slice）。

/** 絵の幅（ドット）。4倍で、本文のいちばん広い幅（1000px）を覆う */
const WIDTH = 260

/** 見出しの絵の高さ（ドット）と、丘・草地の始まる高さ */
const LAND = { height: 56, hill: 30, grass: 43 }

const bannerClass = css`
  display: block;
  width: 100%;
  height: 224px;
  margin-bottom: 16px;
  border-radius: var(--radius);
  @media (max-width: 640px) {
    height: 168px;
  }
`
const FLOWERS = [8, 50, 84, 117, 145, 173, 195, 227, 250]
const CLOUDS = [
  { x: 30, y: 10 },
  { x: 112, y: 6 },
  { x: 188, y: 12 },
]

/** 丘のふち。ゆるい波を1ドットずつの段にする */
const hill = Array.from({ length: WIDTH }, (_, x) => {
  const y = Math.floor(LAND.hill + 4 * Math.sin(x / 17) + 3 * Math.sin(x / 7.3 + 1))
  return `M${x} ${y}h1V${LAND.height}h-1z`
}).join('')

const Landscape = () => (
  <>
    <rect width={WIDTH} height={LAND.height} fill="#fdeedd" />
    {CLOUDS.map(({ x, y }) => (
      <path fill="#ffffff" d={`M${x + 3} ${y}h6v1h3v1h2v1h-14v-1h1v-1h2z`} />
    ))}
    <path fill="#dcedd3" d={hill} />
    <rect y={LAND.grass} width={WIDTH} height={LAND.height - LAND.grass} fill="#bfdeb1" />
    {FLOWERS.map((x, i) => (
      <Item rows={FLOWER} x={x} y={i % 2 === 0 ? 46 : 51} />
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
    viewBox={`0 0 ${WIDTH} ${LAND.height}`}
    preserveAspectRatio="xMidYMax slice"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <Landscape />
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
