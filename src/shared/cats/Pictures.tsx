import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { Boxed, Face, Item, Sitting, Sleeping } from './Cat'
import type { CatName } from './coats'
import { CLOCK, CUP, HEART, PAPER, QUESTION, STEAM } from './items'
import { firstClass } from './motion'

// 画面の中に置く小さな絵。飾りなので読み上げず、印刷もしない。

/** 1ドットを scale px で描く */
type PictureProps = { width: number; height: number; scale: number; class: string | Promise<string>; children: Child }

const Picture = ({ width, height, scale, class: className, children }: PictureProps) => (
  <svg
    class={cx(className, 'no-print')}
    width={width * scale}
    height={height * scale}
    viewBox={`0 0 ${width} ${height}`}
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const fixedClass = css`
  flex: none;
`
/** 見出し・ナビ・リンクの横に置く顔 */
export const FaceIcon = ({ cat, scale, delay }: { cat: CatName; scale: number; delay?: number }) => (
  <Picture width={14} height={11} scale={scale} class={fixedClass}>
    <Face cat={cat} delay={delay ?? 0} />
  </Picture>
)

/** 小さな絵の場面。どの猫も、下の草（SCENE.grass）に座らせる */
const SCENES = {
  /** 箱の猫と CSV */
  load: (
    <>
      <Boxed cat="hachiware" x={20} y={9} delay={1} />
      <Item rows={PAPER} x={5} y={4} />
    </>
  ),
  /** 毎日のお世話 */
  daily: (
    <>
      <Sitting cat="chatora" x={6} y={11} delay={0.4} smile />
      <Item rows={HEART} x={29} y={8} />
      <Item rows={HEART} x={34} y={14} />
    </>
  ),
  /** 通院・獣医師との相談 */
  vet: (
    <>
      <Sitting cat="siam" x={6} y={11} delay={2} />
      <Item rows={CLOCK} x={29} y={8} />
    </>
  ),
  /** 糖尿病を学ぶ */
  learn: (
    <>
      <Sitting cat="kuro" x={6} y={11} delay={3.2} />
      <Item rows={PAPER} x={28} y={9} />
    </>
  ),
  /** 見つからない */
  lost: (
    <>
      <Sitting cat="cream" x={6} y={11} delay={1.4} />
      <Item rows={QUESTION} x={26} y={4} />
    </>
  ),
  /** ひと休み */
  rest: (
    <>
      <Sleeping cat="saba" x={3} y={17} delay={0.3} />
      <Item rows={CUP} x={31} y={20} />
      <g class={firstClass(1.6)}>
        <Item rows={STEAM} x={33} y={15} />
      </g>
    </>
  ),
} satisfies Record<string, Child>

export type SceneName = keyof typeof SCENES

/** 場面の大きさと、草の始まる高さ（ドット） */
const SCENE = { width: 44, height: 30, grass: 27 }
/** 横に広げたときに、草が続く幅（ドット）。3倍で、本文の幅（1000px）を覆う */
const GRASS_WIDTH = 340

const wideClass = css`
  display: block;
  width: 100%;
`
const tufts = Array.from({ length: Math.ceil(GRASS_WIDTH / 6) }, (_, i) => `M${i * 6} ${SCENE.grass + 1}h2v1h-2z`).join(
  '',
)

/** 草の上の小さな絵（44×30 ドット）。wide では、草を親の幅まで伸ばす */
export const Scene = ({ name, scale = 3, wide = false }: { name: SceneName; scale?: number; wide?: boolean }) => (
  <svg
    class={cx(wide ? wideClass : fixedClass, 'no-print')}
    width={SCENE.width * scale}
    height={SCENE.height * scale}
    viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
    preserveAspectRatio="xMinYMax meet"
    shape-rendering="crispEdges"
    aria-hidden="true"
  >
    <rect y={SCENE.grass} width={GRASS_WIDTH} height={SCENE.height - SCENE.grass} fill="var(--grass)" />
    <path fill="var(--grass-dark)" d={`M0 ${SCENE.grass}h${GRASS_WIDTH}v1h-${GRASS_WIDTH}z${tufts}`} />
    {SCENES[name]}
  </svg>
)
