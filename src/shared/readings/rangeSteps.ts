import { type BandKey, bandOf, TARGET_RANGE } from './bands'

/**
 * 「目標範囲内であった時間」の1段。
 * step: 80 から上を 100 ずつに分けた段（band は段の上の端の値の区分）/ band: 60–79 と 60未満（目安の区分のまま）
 */
export type RangeStep =
  | { kind: 'step'; low: number; high: number; band: BandKey }
  | { kind: 'band'; band: 'low' | 'hypo' }

/** 段の幅。80 から上をこの幅で分け、300（変動範囲の上限）を段の切れ目にする */
const STEP_WIDTH = 100

/** 値がその段に入るか */
export const stepMatches = (step: RangeStep, value: number): boolean =>
  step.kind === 'step' ? value >= step.low && value <= step.high : bandOf(value) === step.band

const stepOf = (low: number, high: number): RangeStep => ({ kind: 'step', low, high, band: bandOf(high) })

/**
 * 段（上から高い順）。80–100 / 101–200 / 201–300 / 301–400 … と分け、記録全体の最高値 maxValue を含む段まで出す。
 * 301–400 の段はいつも出す
 */
export const rangeSteps = (maxValue: number): RangeStep[] => {
  const top = Math.max(TARGET_RANGE.high + STEP_WIDTH, Math.ceil(maxValue / STEP_WIDTH) * STEP_WIDTH)
  const upper: RangeStep[] = []
  for (let high = top; high > STEP_WIDTH; high -= STEP_WIDTH) upper.push(stepOf(high - STEP_WIDTH + 1, high))
  return [...upper, stepOf(TARGET_RANGE.low, STEP_WIDTH), { kind: 'band', band: 'low' }, { kind: 'band', band: 'hypo' }]
}
