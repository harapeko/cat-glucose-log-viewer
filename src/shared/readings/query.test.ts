import { describe, expect, it } from 'bun:test'
import { autoReading, reading } from '../../testing/readings'
import { average, filterByRange, sortReadings, statsInRange } from './query'

describe('sortReadings', () => {
  it('日付、時刻の順に並べ、同じ日時の中は元の順', () => {
    const a = reading('2020-11-05', '08:00', 1)
    const b = reading('2020-11-05', '08:00', 2)
    const c = reading('2020-11-04', '23:00', 3)
    const d = reading('2020-11-05', '07:59', 4)
    expect(sortReadings([a, b, c, d])).toStrictEqual([c, d, a, b])
  })
})

describe('average', () => {
  it('記録がなければ null', () => expect(average([])).toBeNull())
  it('四捨五入した整数を返す', () => {
    expect(average([reading('2020-11-05', '01:00', 100), reading('2020-11-05', '02:00', 101)])).toBe(101)
    expect(
      average([
        reading('2020-11-05', '01:00', 100),
        reading('2020-11-05', '02:00', 100),
        reading('2020-11-05', '03:00', 101),
      ]),
    ).toBe(100)
  })
})

describe('filterByRange', () => {
  it('期間の初日と最終日を含む', () => {
    const list = [
      reading('2020-11-04', '23:59', 90),
      reading('2020-11-05', '00:00', 100),
      reading('2020-11-06', '23:59', 130),
      reading('2020-11-07', '00:00', 140),
    ]
    expect(filterByRange(list, '2020-11-05', '2020-11-06').map((r) => r.value)).toEqual([100, 130])
  })
})

describe('statsInRange', () => {
  it('期間に入る自動記録だけに絞る（自動記録のない日はスキャンがあっても空）', () => {
    const auto6 = autoReading('2020-11-06', '04:10', 212)
    const scan6 = reading('2020-11-06', '13:25', 268)
    const scan5 = reading('2020-11-05', '20:00', 300)
    const mixed = [scan5, auto6, scan6]
    expect(statsInRange(mixed, '2020-11-06', '2020-11-06')).toStrictEqual([auto6])
    expect(statsInRange(mixed, '2020-11-05', '2020-11-05')).toStrictEqual([])
  })
})
