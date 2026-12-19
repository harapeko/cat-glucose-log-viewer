import { describe, expect, it } from 'bun:test'
import type { Note } from '../../shared/readings/types'
import { autoReading as auto, reading } from '../../testing/readings'
import { dayRows, groupByWeek, sparklineMax } from './weeklySummary'

const note = (date: string, time: string, parts: Partial<Pick<Note, 'insulin' | 'meals' | 'memos'>>): Note => ({
  date,
  time,
  insulin: [],
  meals: [],
  memos: [],
  ...parts,
})
const insulin = [{ units: [4] }]
const meal = [{ amounts: [{ unit: 'g' as const, value: 30 }] }]

// 11/02（月）: 自動記録 100・200・400、スキャン 50（同じ時刻に食事とインスリン）
//   線と平均・範囲内は自動記録だけ → 平均 (100+200+400)/3 = 233.3… → 233、範囲内 2/3 = 66.7… → 67%
//   最低・最高はスキャンも含むすべての記録から → 50・400
// 11/03（火）: 記録なし、値のない記録もなし → 行を出さない
// 11/04（水）: 自動記録 79・80・300・301 → 平均 760/4 = 190、範囲内（80〜300）80・300 → 50%
// 11/05（木）: 値のない記録だけ（食事とインスリン、メモだけの時刻）
// 11/09（月）: 次の週。自動記録 150
const READINGS = [
  auto('2020-11-02', '12:00', 200),
  auto('2020-11-02', '08:00', 100),
  auto('2020-11-02', '20:00', 400),
  reading('2020-11-02', '08:05', 50),
  auto('2020-11-04', '07:00', 79),
  auto('2020-11-04', '09:00', 80),
  auto('2020-11-04', '19:00', 300),
  auto('2020-11-04', '21:00', 301),
  auto('2020-11-09', '08:00', 150),
  reading('2020-10-30', '08:00', 999), // 期間の外
]
const NOTES = [
  note('2020-11-02', '08:05', { insulin, meals: meal }),
  note('2020-11-05', '08:00', { insulin, meals: meal }),
  note('2020-11-05', '12:00', { memos: ['A'] }),
  note('2020-11-05', '19:30', { insulin }),
]

describe('dayRows', () => {
  const rows = dayRows(READINGS, NOTES, '2020-11-01', '2020-11-09')

  it('記録か値のない記録がある日だけを、古い順に出す', () => {
    expect(rows.map((r) => r.date)).toEqual(['2020-11-02', '2020-11-04', '2020-11-05', '2020-11-09'])
  })

  it('自動記録がある日は、線・平均・範囲内を自動記録から、最低・最高をすべての記録から出す', () => {
    const day = rows[0]
    expect(day?.line.map((r) => r.time)).toEqual(['08:00', '12:00', '20:00'])
    expect(day).toMatchObject({ average: 233, inRange: 67, lowest: 50, highest: 400 })
  })

  it('範囲内は 80 と 300 を含み、79 と 301 を含まない', () => {
    expect(rows[1]).toMatchObject({ average: 190, inRange: 50, lowest: 79, highest: 301 })
  })

  it('スキャンだけの日は、平均・範囲内・線を出さず、最低・最高だけを出す', () => {
    const [row] = dayRows(
      [reading('2020-11-20', '08:00', 90), reading('2020-11-20', '09:00', 110)],
      [],
      '2020-11-20',
      '2020-11-20',
    )
    expect(row).toMatchObject({ line: [], average: null, inRange: null, lowest: 90, highest: 110 })
  })

  it('食事とインスリンの時刻を、値のない記録から時刻の順に出す（メモだけの時刻は入れない）', () => {
    expect(rows[0]).toMatchObject({ mealTimes: ['08:05'], insulinTimes: ['08:05'] })
    expect(rows[2]).toMatchObject({ mealTimes: ['08:00'], insulinTimes: ['08:00', '19:30'] })
  })

  it('値のない記録だけの日は、値をすべて null にする', () => {
    expect(rows[2]).toMatchObject({ line: [], average: null, inRange: null, lowest: null, highest: null })
  })
})

describe('groupByWeek', () => {
  // 期間 11/01（日）〜11/09（月）: 11/01 は前の週（10/26〜）の日曜日、11/09 は次の週の月曜日
  const weeks = groupByWeek(dayRows(READINGS, NOTES, '2020-11-01', '2020-11-09'), READINGS, '2020-11-01', '2020-11-09')

  it('月曜〜日曜の週にまとめ、期間の端の週は期間に入る日だけを週の範囲にする', () => {
    expect(weeks.map((w) => [w.start, w.end, w.days.map((d) => d.date)])).toEqual([
      ['2020-11-02', '2020-11-08', ['2020-11-02', '2020-11-04', '2020-11-05']],
      ['2020-11-09', '2020-11-09', ['2020-11-09']], // 11/10〜11/15 は期間の外
    ])
  })

  it('期間が週の途中から始まるとき、週の始まりは期間の始まりになる', () => {
    const partial = groupByWeek(
      dayRows(READINGS, NOTES, '2020-11-04', '2020-11-05'),
      READINGS,
      '2020-11-04',
      '2020-11-05',
    )
    expect(partial.map((w) => [w.start, w.end])).toEqual([['2020-11-04', '2020-11-05']])
  })

  it('週の値は、その週の記録をまとめて出す（日ごとの平均の平均ではない）', () => {
    // 線の記録: 100,200,400（11/2）と 79,80,300,301（11/4）→ 1460/7 = 208.57… → 209
    // （日ごとの平均の平均なら (233+190)/2 = 211.5 になる）
    // 範囲内: 100,200,80,300 → 4/7 = 57.1… → 57%。最低・最高はすべての記録から → 50・400
    expect(weeks[0]).toMatchObject({ average: 209, inRange: 57, lowest: 50, highest: 400 })
    expect(weeks[1]).toMatchObject({ average: 150, inRange: 100, lowest: 150, highest: 150 })
  })
})

const rowsWith = (values: number[]) =>
  dayRows(
    values.map((v, i) => auto('2020-11-02', `0${i}:00`, v)),
    [],
    '2020-11-02',
    '2020-11-02',
  )

describe('sparklineMax', () => {
  it('いちばん高い値を 50 に切り上げる。350 より低ければ 350', () => {
    expect(sparklineMax(rowsWith([100, 200]))).toBe(350)
    expect(sparklineMax(rowsWith([350]))).toBe(350)
    expect(sparklineMax(rowsWith([351]))).toBe(400)
    expect(sparklineMax(rowsWith([489]))).toBe(500)
    expect(sparklineMax([])).toBe(350)
  })
})
