import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { Boxed, Face, Item, Sitting, Sleeping } from './Cat'
import type { CatName } from './coats'
import { CLOCK, CUP, HEART, PAPER, PAWPRINT, QUESTION, STEAM } from './items'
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

/** カードの題の前に置く足あと */
export const PawMark = () => (
  <Picture width={7} height={6} scale={2} class={fixedClass}>
    <Item rows={PAWPRINT} />
  </Picture>
)

/** 小さな絵の場面と、その背景の色（README の絵と同じ） */
const SCENES = {
  /** 箱の猫と CSV */
  load: {
    color: '#e9f3e3',
    body: (
      <>
        <Boxed cat="hachiware" x={20} y={9} delay={1} />
        <Item rows={PAPER} x={5} y={4} />
      </>
    ),
  },
  /** 毎日のお世話 */
  daily: {
    color: '#fdeedd',
    body: (
      <>
        <Sitting cat="chatora" x={6} y={11} delay={0.4} smile />
        <Item rows={HEART} x={29} y={8} />
        <Item rows={HEART} x={34} y={14} />
      </>
    ),
  },
  /** 通院・獣医師との相談 */
  vet: {
    color: '#e4ebf7',
    body: (
      <>
        <Sitting cat="siam" x={6} y={11} delay={2} />
        <Item rows={CLOCK} x={29} y={8} />
      </>
    ),
  },
  /** 糖尿病を学ぶ */
  learn: {
    color: '#f3ecfa',
    body: (
      <>
        <Sitting cat="kuro" x={6} y={11} delay={3.2} />
        <Item rows={PAPER} x={28} y={9} />
      </>
    ),
  },
  /** 見つからない */
  lost: {
    color: '#f3ecfa',
    body: (
      <>
        <Sitting cat="cream" x={6} y={11} delay={1.4} />
        <Item rows={QUESTION} x={26} y={4} />
      </>
    ),
  },
  /** ひと休み */
  rest: {
    color: '#f3ecfa',
    body: (
      <>
        <Sleeping cat="saba" x={3} y={17} delay={0.3} />
        <Item rows={CUP} x={31} y={20} />
        <g class={firstClass(1.6)}>
          <Item rows={STEAM} x={33} y={15} />
        </g>
      </>
    ),
  },
} satisfies Record<string, { color: string; body: Child }>

export type SceneName = keyof typeof SCENES

const sceneClass = css`
  flex: none;
  border-radius: 10px;
`
/** 背景のついた小さな絵（44×30 ドット） */
export const Scene = ({ name, scale = 3 }: { name: SceneName; scale?: number }) => (
  <Picture width={44} height={30} scale={scale} class={sceneClass}>
    <rect width="44" height="30" fill={SCENES[name].color} />
    {SCENES[name].body}
  </Picture>
)
