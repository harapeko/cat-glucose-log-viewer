import { describe, expect, it } from 'bun:test'
import { autoReading, reading } from '../../testing/readings'
import { lowDays } from './lowDays'

describe('lowDays（低かった日）', () => {
  const list = [
    autoReading('2020-10-31', '08:00', 50), // 期間の外
    autoReading('2020-11-01', '08:00', 80), // 最低 80 → 目安の下限ちょうどなので入れない
    autoReading('2020-11-01', '12:00', 200),
    autoReading('2020-11-02', '08:00', 79), // 最低 79 → 入れる
    autoReading('2020-11-03', '07:00', 100),
    reading('2020-11-03', '07:10', 55), // スキャン 55 が最低 → スキャンも含めて選ぶ
    autoReading('2020-11-04', '08:00', 70), // 同じ 70 が2回 → 早い 08:00
    autoReading('2020-11-04', '09:00', 70),
    autoReading('2020-11-05', '08:00', 49), // 期間の外
  ]
  const days = lowDays(list, '2020-11-01', '2020-11-04')

  it('最低値が80未満だった日だけを、古い順に出す（80ちょうど・期間の外は出さない）', () => {
    expect(days.map((d) => d.date)).toStrictEqual(['2020-11-02', '2020-11-03', '2020-11-04'])
  })

  it('最低値はスキャンも含めて選び、同じ値なら早い時刻にする', () => {
    expect(days.map((d) => [d.reading.time, d.reading.value, d.reading.kind ?? 'scan'])).toStrictEqual([
      ['08:00', 79, 'auto'],
      ['07:10', 55, 'scan'],
      ['08:00', 70, 'auto'],
    ])
  })

  it('記録がなければ空', () => {
    expect(lowDays([], '2020-11-01', '2020-11-04')).toStrictEqual([])
  })
})
