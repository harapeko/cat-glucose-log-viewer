// 血糖値の目安（mg/dL）。インスリン治療中の猫について、2026年 AAHA ガイドラインが示す値。
// 人の目標範囲（リブレの緑の帯 70〜180 など）とは違うので注意。値を変えるときはここだけ直す。

/** 治療中の血糖変動範囲の目安 */
export const TARGET_RANGE = { low: 80, high: 300 } as const

/** 理想的な最低血糖値（血糖曲線のいちばん低いところ） */
export const IDEAL_NADIR = { low: 80, high: 150 } as const

/** これ未満は明らかな低血糖 */
export const HYPO_THRESHOLD = 60

/** 値の区分。high: 変動範囲より高い / inRange: 変動範囲内 / low: 範囲より低い / hypo: 明らかな低血糖 */
export type BandKey = 'high' | 'inRange' | 'low' | 'hypo'

/** 区分を高い順に（表示の並びもこの順） */
export const BAND_KEYS: readonly BandKey[] = ['high', 'inRange', 'low', 'hypo']

/** 値がどの区分に入るか。画面に出す名前や色は、この区分から引く */
export const bandOf = (value: number): BandKey => {
  if (!Number.isFinite(value)) throw new Error(`血糖値が数ではありません: ${value}`)
  if (value > TARGET_RANGE.high) return 'high'
  if (value >= TARGET_RANGE.low) return 'inRange'
  if (value >= HYPO_THRESHOLD) return 'low'
  return 'hypo'
}
