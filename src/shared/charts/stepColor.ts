import type { RangeStep } from '../readings/rangeSteps'
import { BAND_COLORS } from './bandColor'

/**
 * 100 ずつの段の色。段の上の端の値ごとに持つ。80〜300 は緑の濃淡、300 より上は橙から茶へ。
 * 300 の境目をはさむ 201–300 と 301–400 がいちばん淡く、境目から離れるほど濃い
 */
const STEP_COLORS = new Map<number, string>([
  [100, 'var(--step-80-100)'],
  [200, 'var(--step-101-200)'],
  [300, 'var(--step-201-300)'],
  [400, 'var(--step-301-400)'],
  [500, 'var(--step-401-500)'],
])
/** いちばん高い段の色。値の上限は 600 なので 501–600 の色。それより上の段ができても同じ色にする */
const TOP_STEP_COLOR = 'var(--step-501-600)'

/** 段の色。60–79 と 60未満は目安の区分の色 */
export const stepColor = (step: RangeStep): string =>
  step.kind === 'band' ? BAND_COLORS[step.band] : (STEP_COLORS.get(step.high) ?? TOP_STEP_COLOR)
