import type { Reading } from '../shared/readings/types'

// テストで使う、作り物の血糖値の記録を短く書く関数

/** スキャンした値（スキャンはその日の最低・最高にだけ使う） */
export const reading = (date: string, time: string, value: number): Reading => ({ date, time, value })

/** 15分ごとの自動の記録 */
export const autoReading = (date: string, time: string, value: number): Reading => ({ date, time, value, kind: 'auto' })
