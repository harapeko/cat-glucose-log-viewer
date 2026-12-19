import { describe, expect, it } from 'bun:test'
import { autoReading, reading } from '../../testing/readings'
import { isAuto, statsReadingsOf } from './kind'

describe('記録の種類', () => {
  const scan5 = reading('2020-11-05', '20:00', 300)
  const auto6 = autoReading('2020-11-06', '04:10', 212)
  const scan6 = reading('2020-11-06', '13:25', 268)

  it('isAuto: kind が auto なら自動記録、書いていなければスキャン', () => {
    expect(isAuto(auto6)).toBe(true)
    expect(isAuto(scan6)).toBe(false)
  })

  it('statsReadingsOf: 自動記録だけを使い、自動記録のない日もスキャンでは集計しない', () => {
    expect(statsReadingsOf([scan5, auto6, scan6])).toStrictEqual([auto6])
    expect(statsReadingsOf([scan5])).toStrictEqual([])
  })
})
