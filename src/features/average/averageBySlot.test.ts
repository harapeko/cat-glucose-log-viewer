import { describe, expect, it } from 'bun:test'
import { reading } from '../../testing/readings'
import { averageBySlot } from './averageBySlot'

describe('averageBySlot', () => {
  it('0:00 から3時間ごとの8つの時間帯を返す', () => {
    expect(averageBySlot([]).map((s) => s.startHour)).toEqual([0, 3, 6, 9, 12, 15, 18, 21])
  })

  it('記録がない時間帯は null、件数は0', () => {
    expect(averageBySlot([])[0]).toEqual({ startHour: 0, average: null, count: 0 })
  })

  it('時間帯の境目は始まりの側に入る（02:59 は0時台、03:00 は3時台、23:59 は21時台）', () => {
    const slots = averageBySlot([
      reading('2020-11-05', '02:59', 100),
      reading('2020-11-05', '03:00', 200),
      reading('2020-11-05', '23:59', 300),
    ])
    expect(slots[0]).toMatchObject({ average: 100, count: 1 })
    expect(slots[1]).toMatchObject({ average: 200, count: 1 })
    expect(slots[7]).toMatchObject({ average: 300, count: 1 })
  })

  it('日付をまたいで同じ時間帯をまとめる', () => {
    const slots = averageBySlot([reading('2020-11-04', '19:00', 300), reading('2020-11-05', '20:59', 101)])
    expect(slots[6]).toEqual({ startHour: 18, average: 201, count: 2 })
  })
})
