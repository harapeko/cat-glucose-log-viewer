import { describe, expect, it } from 'bun:test'
import type { Reading } from '../../shared/readings/types'
import { reading } from '../../testing/readings'
import { hourlyExtremes } from './hourlyExtremes'

const auto = (time: string, value: number): Reading => ({ date: '2020-11-05', time, value, kind: 'auto' })

describe('hourlyExtremes', () => {
  const hours = hourlyExtremes([
    auto('08:00', 300),
    reading('2020-11-05', '08:30', 120), // スキャンも数える
    auto('08:59', 200),
    auto('09:00', 410), // 9時台
    auto('00:00', 55),
    auto('23:59', 350),
  ])

  it('00時台から23時台までの24個に分ける', () => {
    expect(hours.map((h) => h.hour)).toEqual(Array.from({ length: 24 }, (_, i) => i))
  })

  it('自動記録もスキャンも含めて、1時間の最高と最低を出す', () => {
    // 8時台: 300・120・200 → 最高 300、最低 120
    expect(hours[8]).toEqual({ hour: 8, highest: 300, lowest: 120 })
  })

  it('境目の時刻は、その時の側に入る（09:00 は 9時台、00:00 は 0時台、23:59 は 23時台）', () => {
    expect(hours[9]).toEqual({ hour: 9, highest: 410, lowest: 410 })
    expect(hours[0]).toEqual({ hour: 0, highest: 55, lowest: 55 })
    expect(hours[23]).toEqual({ hour: 23, highest: 350, lowest: 350 })
  })

  it('記録のない時は、最高も最低も null', () => {
    expect(hours[12]).toEqual({ hour: 12, highest: null, lowest: null })
  })
})
