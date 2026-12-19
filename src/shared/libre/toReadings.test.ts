import { describe, expect, it } from 'bun:test'
import type { LibreRecord } from './export'
import { DUPLICATE_MINUTES, notesFromLibre, readingsFromLibre } from './toReadings'

// 記録はすべて作り物
const auto = (time: string, value: number, date = '2026-04-10'): LibreRecord => ({ kind: 'auto', date, time, value })
const scan = (time: string, value: number, date = '2026-04-10'): LibreRecord => ({ kind: 'scan', date, time, value })
const insulin = (time: string, units: number[], date = '2026-04-10'): LibreRecord => ({
  kind: 'insulin',
  date,
  time,
  units,
})
const meal = (time: string, grams: number[], date = '2026-04-10'): LibreRecord => ({
  kind: 'meal',
  date,
  time,
  amounts: grams.map((value) => ({ unit: 'g', value })),
})
const memo = (time: string, text: string, date = '2026-04-10'): LibreRecord => ({ kind: 'memo', date, time, text })
const timesOf = (records: readonly LibreRecord[]) => readingsFromLibre(records).map((r) => `${r.time} ${r.value}`)

describe('readingsFromLibre（自動の記録）', () => {
  it('自動の記録を kind: auto の記録にする', () => {
    expect(readingsFromLibre([auto('07:15', 182)])).toStrictEqual([
      { date: '2026-04-10', time: '07:15', value: 182, kind: 'auto' },
    ])
  })

  it(`別の端末が数分ずれて残した同じ記録は、先のものだけ残す（${DUPLICATE_MINUTES}分以内は重なり、それより離れていれば別の記録）`, () => {
    expect(timesOf([auto('07:22', 180), auto('07:15', 182), auto('07:30', 176), auto('07:37', 171)])).toStrictEqual([
      '07:15 182',
      '07:30 176', // 07:15 から15分
    ])
    expect(timesOf([auto('07:15', 182), auto('07:23', 179)])).toStrictEqual(['07:15 182', '07:23 179']) // 8分
  })

  it('日をまたいでも時間の順に比べる', () => {
    const records = [auto('00:02', 200, '2026-04-11'), auto('23:58', 210)]
    expect(readingsFromLibre(records).map((r) => `${r.date} ${r.time}`)).toStrictEqual(['2026-04-10 23:58'])
  })
})

describe('readingsFromLibre（スキャンした値）', () => {
  it('同じ日時・同じ値の行は1つにし、同じ分でも値が違えば両方残す（CSV の順のまま）', () => {
    const records = [
      scan('08:01', 160),
      scan('08:01', 160),
      scan('08:01', 158),
      scan('08:00', 161),
      scan('08:01', 160, '2026-04-11'),
    ]
    expect(readingsFromLibre(records)).toStrictEqual([
      { date: '2026-04-10', time: '08:01', value: 160 },
      { date: '2026-04-10', time: '08:01', value: 158 },
      { date: '2026-04-10', time: '08:00', value: 161 },
      { date: '2026-04-11', time: '08:01', value: 160 },
    ])
  })

  it('自動の記録のあとに並べる', () => {
    expect(timesOf([scan('06:00', 150), auto('07:15', 182)])).toStrictEqual(['07:15 182', '06:00 150'])
  })
})

describe('notesFromLibre', () => {
  it('インスリン・食事・メモを、日時ごとに1つにまとめる（血糖値は入れない）', () => {
    const records = [
      auto('08:00', 182),
      insulin('08:00', [4]),
      meal('08:00', [30]),
      memo('08:00', 'カリカリ'),
      scan('08:00', 180),
    ]
    expect(notesFromLibre(records)).toStrictEqual([
      {
        date: '2026-04-10',
        time: '08:00',
        insulin: [{ units: [4] }],
        meals: [{ amounts: [{ unit: 'g', value: 30 }] }],
        memos: ['カリカリ'],
      },
    ])
  })

  it('日時の順に並べる。同じ日時の中は CSV の順で、間に別の日時の記録が挟まってもまとめる', () => {
    const records = [
      memo('08:00', 'B', '2026-04-11'),
      meal('19:00', [15]),
      memo('08:00', 'A', '2026-04-11'),
      memo('08:00', 'x'),
      meal('19:00', [30]),
    ]
    const summary = notesFromLibre(records).map((n) => [
      n.date,
      n.time,
      n.meals.flatMap((m) => m.amounts.map((a) => a.value)),
      n.memos,
    ])
    expect(summary).toStrictEqual([
      ['2026-04-10', '08:00', [], ['x']],
      ['2026-04-10', '19:00', [15, 30], []],
      ['2026-04-11', '08:00', [], ['B', 'A']],
    ])
  })

  it('同じ日時に同じ内容があっても、1件ずつ残す（量を足したり、1つにしたりしない）', () => {
    const records = [
      insulin('08:00', [2]),
      insulin('08:00', [2]),
      meal('08:00', [15]),
      meal('08:00', [15]),
      memo('08:00', 'カリカリ'),
      memo('08:00', 'カリカリ'),
    ]
    expect(notesFromLibre(records)).toStrictEqual([
      {
        date: '2026-04-10',
        time: '08:00',
        insulin: [{ units: [2] }, { units: [2] }],
        meals: [{ amounts: [{ unit: 'g', value: 15 }] }, { amounts: [{ unit: 'g', value: 15 }] }],
        memos: ['カリカリ', 'カリカリ'],
      },
    ])
  })
})
