import type { Reading } from './types'

/** 15分ごとの自動の記録か（そうでなければスキャンした値） */
export const isAuto = (r: Reading): boolean => r.kind === 'auto'

/**
 * 平均・範囲内・グラフの線などに使う記録。15分ごとの自動記録だけ。
 * スキャンは見たいときに続けて何回も読むので、回数で数えると時間帯が偏る。スキャンはその日の最低・最高にだけ使う
 */
export const statsReadingsOf = (list: readonly Reading[]): Reading[] => list.filter(isAuto)
