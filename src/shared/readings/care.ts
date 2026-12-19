import type { Note } from './types'

/** 食事とインスリン。グラフの下に時刻だけを印で出す（量は出さない） */
export type CareKind = 'meal' | 'insulin'

export type CareMark = { kind: CareKind; date: string; time: string }

/**
 * 値のない記録から、食事とインスリンの時刻を取り出す（同じ時刻の同じ種類は1つ）。
 * 食事かどうかは記録タイプで見分けた Note の欄で決め、メモの文字では見分けない
 */
export const careMarks = (notes: readonly Note[]): CareMark[] =>
  notes.flatMap(({ date, time, insulin, meals }) => [
    ...(meals.length > 0 ? [{ kind: 'meal' as const, date, time }] : []),
    ...(insulin.length > 0 ? [{ kind: 'insulin' as const, date, time }] : []),
  ])
