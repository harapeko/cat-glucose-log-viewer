import { describe, expect, it } from 'bun:test'
import { autoReading, reading } from '../../testing/readings'
import { groupByDate, historyEntries, NEAREST_AUTO_MINUTES, nearestAuto, timelineEntries } from './timeline'
import type { Note } from './types'

const at = (time: string, date = '2020-11-09') => ({ date, time })
const note = (date: string, time: string, memo: string): Note => ({ date, time, insulin: [], meals: [], memos: [memo] })

describe('groupByDate', () => {
  it('日付ごとにまとめ、入力の順を保つ', () => {
    const list = [
      reading('2020-11-05', '08:00', 100),
      reading('2020-11-04', '08:00', 90),
      reading('2020-11-05', '07:00', 120),
      reading('2020-11-06', '08:00', 80),
    ]
    const groups = groupByDate(list)
    expect([...groups.keys()]).toEqual(['2020-11-05', '2020-11-04', '2020-11-06'])
    expect(groups.get('2020-11-05')?.map((r) => r.value)).toEqual([100, 120])
  })
})

describe('nearestAuto（値のない記録の時刻にいちばん近い自動記録）', () => {
  const autos = [autoReading('2020-11-09', '08:00', 300), autoReading('2020-11-09', '08:16', 320)]

  it(`前後 ${NEAREST_AUTO_MINUTES} 分以内でいちばん近いものを選ぶ（16分あいた真ん中の 08:08 でも選べる）`, () => {
    expect(NEAREST_AUTO_MINUTES).toBe(8)
    expect(nearestAuto(autos, at('08:03'))?.value).toBe(300)
    expect(nearestAuto(autos, at('08:10'))?.value).toBe(320)
    expect(nearestAuto(autos, at('08:08'))?.value).toBe(300) // どちらも8分。同じだけ離れていれば早いほう
  })

  it('8分ちょうどは選び、9分離れていれば選ばない', () => {
    expect(nearestAuto(autos, at('07:52'))?.value).toBe(300)
    expect(nearestAuto(autos, at('07:51'))).toBeUndefined()
    expect(nearestAuto(autos, at('08:24'))?.value).toBe(320)
    expect(nearestAuto(autos, at('08:25'))).toBeUndefined()
  })

  it('日をまたいでも探す（11/9 23:58 の記録に 11/10 00:03 の自動記録）', () => {
    expect(nearestAuto([autoReading('2020-11-10', '00:03', 150)], at('23:58'))?.value).toBe(150)
  })
})

describe('historyEntries（値のない記録の行）', () => {
  it('自動記録が日時の順に並んでいなくても、同じだけ離れていれば早いほうを添える', () => {
    const rows = historyEntries(
      [autoReading('2020-11-09', '08:16', 320), autoReading('2020-11-09', '08:00', 300)],
      [note('2020-11-09', '08:08', 'A')],
    )
    expect(rows[0]?.value).toBe(300)
  })

  it('値のない記録だけを時刻の順に並べ、近い自動記録の値と時刻を添える（スキャンは使わない）', () => {
    const b = note('2020-11-10', '07:05', 'B')
    const a = note('2020-11-09', '08:00', 'A')
    const c = note('2020-11-09', '12:00', 'C')
    const rows = historyEntries(
      [
        autoReading('2020-11-09', '07:59', 400),
        reading('2020-11-09', '08:00', 999),
        autoReading('2020-11-10', '07:00', 350),
      ],
      [b, a, c],
    )
    expect(rows).toStrictEqual([
      { date: '2020-11-09', time: '08:00', note: a, value: 400, valueTime: '07:59' },
      { date: '2020-11-09', time: '12:00', note: c },
      { date: '2020-11-10', time: '07:05', note: b, value: 350, valueTime: '07:00' },
    ])
  })
})

describe('timelineEntries（履歴の行）', () => {
  // 11/23: 自動記録 07:58・08:13・08:28・09:03、スキャン 08:20、値のない記録 08:13（同じ時刻の自動記録あり）・08:20
  // 11/24 00:03 の自動記録と 11/22 23:58 の自動記録は期間の外
  const readings = [
    autoReading('2020-11-22', '23:58', 100),
    autoReading('2020-11-23', '08:28', 330),
    autoReading('2020-11-23', '07:58', 300),
    autoReading('2020-11-23', '08:13', 310),
    reading('2020-11-23', '08:20', 999),
    autoReading('2020-11-23', '09:03', 340),
    autoReading('2020-11-24', '00:03', 400),
  ]
  const insulin: Note = { date: '2020-11-23', time: '08:20', insulin: [{ units: [5] }], meals: [], memos: [] }
  const meal = note('2020-11-23', '08:13', 'A')
  const notes = [insulin, meal, note('2020-11-24', '00:05', '期間の外')]
  const period = { start: '2020-11-23', end: '2020-11-23' }

  it('期間の自動記録をすべて並べ、値のない記録の行を時刻の順に差し込む（同じ時刻なら自動記録が先。スキャンは出さない）', () => {
    expect(timelineEntries(readings, notes, period)).toStrictEqual([
      { date: '2020-11-23', time: '07:58', value: 300 },
      { date: '2020-11-23', time: '08:13', value: 310 },
      { date: '2020-11-23', time: '08:13', note: meal, value: 310, valueTime: '08:13' },
      // 08:20 に近いのは 08:13（7分）と 08:28（8分）→ 08:13
      { date: '2020-11-23', time: '08:20', note: insulin, value: 310, valueTime: '08:13' },
      { date: '2020-11-23', time: '08:28', value: 330 },
      { date: '2020-11-23', time: '09:03', value: 340 },
    ])
  })
})
