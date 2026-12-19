import { describe, expect, it } from 'bun:test'
import type { Note } from '../../shared/readings/types'
import { autoReading as auto, reading } from '../../testing/readings'
import { dayRecords } from './dayRecords'

const memo = (date: string, time: string, text: string): Note => ({ date, time, insulin: [], meals: [], memos: [text] })

// 11/05: 自動記録 100・200・300（並びはばらばら）、スキャン 50・400
//   平均は自動記録だけ → 200。最低・最高はスキャンも含むすべての記録 → 50・400
// 11/06: 記録なし → 出さない
// 11/07: 値のない記録だけ
// 11/08: スキャンだけ 90・110 → 平均は出さない（自動記録がないので null）、最低・最高は 90・110
const READINGS = [
  auto('2020-11-05', '12:00', 200),
  auto('2020-11-05', '08:00', 100),
  auto('2020-11-05', '20:00', 300),
  reading('2020-11-05', '08:05', 50),
  reading('2020-11-05', '21:00', 400),
  reading('2020-11-08', '07:00', 90),
  reading('2020-11-08', '19:00', 110),
  reading('2020-11-09', '07:00', 999), // 期間の外
]
const NOTES = [memo('2020-11-05', '08:05', 'B'), memo('2020-11-05', '07:30', 'A'), memo('2020-11-07', '19:30', 'C')]

describe('dayRecords', () => {
  const days = dayRecords(READINGS, NOTES, '2020-11-05', '2020-11-08')

  it('記録か値のない記録がある日だけを、古い順に出す', () => {
    expect(days.map((d) => d.date)).toEqual(['2020-11-05', '2020-11-07', '2020-11-08'])
  })

  it('その日の記録を時刻の順に並べる', () => {
    expect(days[0]?.readings.map((r) => r.time)).toEqual(['08:00', '08:05', '12:00', '20:00', '21:00'])
  })

  it('平均は自動記録だけから、最低・最高はスキャンも含むすべての記録から出す', () => {
    expect(days[0]).toMatchObject({ average: 200, lowest: 50, highest: 400 })
    expect(days[2]).toMatchObject({ average: null, lowest: 90, highest: 110 })
  })

  it('値のない記録は、その日の分を時刻の順に出す', () => {
    expect(days[0]?.notes.map((n) => n.memos)).toEqual([['A'], ['B']])
  })

  it('値のない記録だけの日は、値をすべて null にする', () => {
    expect(days[1]).toMatchObject({ readings: [], average: null, lowest: null, highest: null })
    expect(days[1]?.notes.map((n) => n.memos)).toEqual([['C']])
  })
})
