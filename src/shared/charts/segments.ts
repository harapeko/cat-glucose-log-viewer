import { toMinutes } from '../readings/date'
import type { Reading } from '../readings/types'

/** これより間が空いた記録同士は実線でつながない（分）。間は点線にして、値が分からないことを示す */
export const MAX_GAP_MINUTES = 180

const timeOfDay = (r: Reading) => toMinutes(r.time)

/**
 * 記録を、間が空きすぎたところで区切る。入力は時間の昇順であること。
 * minutesOf は記録の位置（分）。日をまたいで並べるときは、その範囲の始まりから数えた分を渡す。
 */
export const splitByGap = (
  list: readonly Reading[],
  maxGap = MAX_GAP_MINUTES,
  minutesOf: (r: Reading) => number = timeOfDay,
): Reading[][] => {
  const segments: Reading[][] = []
  let current: Reading[] = []
  for (const r of list) {
    const prev = current.at(-1)
    if (prev && minutesOf(r) - minutesOf(prev) > maxGap) {
      segments.push(current)
      current = []
    }
    current.push(r)
  }
  if (current.length > 0) segments.push(current)
  return segments
}

/** 区切った記録の、あいだの切れ目（前の区切りの最後の記録と、次の区切りの最初の記録の組） */
export const gapsBetween = (segments: readonly (readonly Reading[])[]): [Reading, Reading][] =>
  segments.slice(1).flatMap((segment, i) => {
    const from = segments[i]?.at(-1)
    const to = segment[0]
    return from && to ? [[from, to] as [Reading, Reading]] : []
  })
