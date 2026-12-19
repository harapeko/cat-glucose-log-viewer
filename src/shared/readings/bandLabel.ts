// 区分の表示名（「301以上」など）。数は bands.ts の目安から、書き方は辞書から取る。
import type { Dictionary } from '../i18n/dictionary'
import { type BandKey, HYPO_THRESHOLD, TARGET_RANGE } from './bands'
import type { RangeStep } from './rangeSteps'

/** 区分ごとの範囲の書き方 */
const LABELS: Record<BandKey, (range: Dictionary['range']) => string> = {
  high: (range) => range.atLeast(TARGET_RANGE.high + 1),
  inRange: (range) => range.between(TARGET_RANGE.low, TARGET_RANGE.high),
  low: (range) => range.between(HYPO_THRESHOLD, TARGET_RANGE.low - 1),
  hypo: (range) => range.below(HYPO_THRESHOLD),
}

/** 区分の表示名。値は bandOf で区分にしてから引く */
export const bandLabel = (key: BandKey, dictionary: Dictionary): string => LABELS[key](dictionary.range)

/** 「目標範囲内であった時間」の段の表示名。100 ずつの段は範囲の書き方、60–79 と 60未満は区分の表示名 */
export const stepLabel = (step: RangeStep, dictionary: Dictionary): string =>
  step.kind === 'band' ? bandLabel(step.band, dictionary) : dictionary.range.between(step.low, step.high)
