import { css, keyframes } from 'hono/css'

// 猫の動き。どれもコマ送りで、動きを減らす設定のときは止める。
// delay は動き出しをずらす秒数。並んだ猫がそろって動かないようにする。

const blink = keyframes`
  0%, 93% { opacity: 0; }
  94%, 100% { opacity: 1; }
`
const first = keyframes`
  0% { opacity: 1; }
  50%, 100% { opacity: 0; }
`
const second = keyframes`
  0% { opacity: 0; }
  50%, 100% { opacity: 1; }
`
const float = keyframes`
  to { transform: translate(2px, -3px); }
`
const stroll = keyframes`
  from { transform: translate(-26px, 0); }
  to { transform: translate(262px, 0); }
`
const strollFar = keyframes`
  from { transform: translate(-216px, 0); }
  to { transform: translate(452px, 0); }
`

/** 目を閉じた顔。ときどき重ねて、まばたきにする */
export const blinkClass = (delay: number) => css`
  opacity: 0;
  animation: ${blink} 5s steps(1) -${delay}s infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
/** 入れ替える2つの絵の1つめ。止めたときはこちらだけを見せる */
export const firstClass = (seconds: number, delay = 0) => css`
  animation: ${first} ${seconds}s steps(1) -${delay}s infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
/** 入れ替える2つの絵の2つめ */
export const secondClass = (seconds: number, delay = 0) => css`
  opacity: 0;
  animation: ${second} ${seconds}s steps(1) -${delay}s infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
/** 寝息 */
export const floatClass = (delay: number) => css`
  animation: ${float} 3s steps(3) -${delay}s infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
/** 野原の絵で、猫が並ぶ所（幅 260）を横切って歩く。それより広い画面では、絵のはしからはしまで同じ速さで歩く */
export const strollClass = css`
  transform: translate(30px, 0);
  animation: ${stroll} 44s steps(288) -9s infinite;
  @media (min-width: 1041px) {
    animation: ${strollFar} 102s steps(668) -38s infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`
