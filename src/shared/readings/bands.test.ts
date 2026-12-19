import { describe, expect, it } from 'bun:test'
import { bandOf } from './bands'

// 猫の目安: 変動範囲 80〜300、明らかな低血糖 60未満（2026年 AAHA ガイドライン）
describe('bandOf（範囲の境界値）', () => {
  it.each([
    [20, 'hypo'],
    [59, 'hypo'],
    [60, 'low'],
    [79, 'low'],
    [80, 'inRange'],
    [150, 'inRange'],
    [300, 'inRange'],
    [301, 'high'],
    [600, 'high'],
  ] as const)('%i mg/dL は %s', (value, key) => {
    expect(bandOf(value)).toBe(key)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])('数でない値（%p）は例外になる', (value) => {
    expect(() => bandOf(value)).toThrow('血糖値が数ではありません')
  })
})
