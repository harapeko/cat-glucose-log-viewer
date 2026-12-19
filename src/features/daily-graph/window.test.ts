import { describe, expect, it } from 'bun:test'
import { reading } from '../../testing/readings'
import { midnightIn, minutesInWindow, offsetInWindow, parseWindowStart, readingsInWindow, windowDateOf } from './window'

describe('parseWindowStart', () => {
  it.each([
    ['0', 0],
    ['6', 6],
    ['12', 12],
    ['18', 18],
  ] as const)('?from=%s は %i時から', (value, hour) => {
    expect(parseWindowStart(value)).toBe(hour)
  })

  it.each([undefined, '', 'abc', '5', '24', '-6', '18.5', '0x12', '1.8e1', ' 18', '018'])(
    '決まった書き方でない %s は 0時から',
    (value) => {
      expect(parseWindowStart(value)).toBe(0)
    },
  )
})

describe('windowDateOf', () => {
  it.each([
    ['2020-11-06', '01:02', 18, '2020-11-05'],
    ['2020-11-06', '17:59', 18, '2020-11-05'],
    ['2020-11-06', '18:00', 18, '2020-11-06'],
    ['2020-11-06', '05:59', 6, '2020-11-05'],
    ['2020-11-06', '06:00', 6, '2020-11-06'],
    ['2020-11-06', '00:00', 0, '2020-11-06'],
    ['2020-11-06', '23:59', 0, '2020-11-06'],
    ['2026-01-01', '03:00', 12, '2025-12-31'],
  ] as const)('%s %s の記録は、%i時からなら %s から始まる範囲に入る', (date, time, start, expected) => {
    expect(windowDateOf({ date, time, value: 100 }, start)).toBe(expected)
  })
})

describe('minutesInWindow: 範囲の始まりから数えた分', () => {
  const evening = { date: '2020-11-05', start: 18 } as const

  it('0時から始まる範囲では、その日の時刻そのもの（0〜1439）', () => {
    const day = { date: '2020-11-05', start: 0 } as const
    expect(minutesInWindow(reading('2020-11-05', '00:00', 100), day)).toBe(0)
    expect(minutesInWindow(reading('2020-11-05', '23:59', 100), day)).toBe(1439)
    expect(minutesInWindow(reading('2020-11-06', '00:00', 100), day)).toBeNull()
    expect(minutesInWindow(reading('2020-11-04', '23:59', 100), day)).toBeNull()
  })

  it('18時からの範囲: その日の 18:00 が 0、翌日の 17:59 が 1439', () => {
    expect(minutesInWindow(reading('2020-11-05', '18:00', 100), evening)).toBe(0)
    expect(minutesInWindow(reading('2020-11-05', '23:56', 100), evening)).toBe(356)
    expect(minutesInWindow(reading('2020-11-06', '00:04', 100), evening)).toBe(364)
    expect(minutesInWindow(reading('2020-11-06', '17:59', 100), evening)).toBe(1439)
  })

  it('18時からの範囲: その日の 17:59 と、翌日の 18:00 は範囲の外', () => {
    expect(minutesInWindow(reading('2020-11-05', '17:59', 100), evening)).toBeNull()
    expect(minutesInWindow(reading('2020-11-06', '18:00', 100), evening)).toBeNull()
    expect(minutesInWindow(reading('2020-11-07', '00:00', 100), evening)).toBeNull()
  })
})

describe('readingsInWindow', () => {
  it('日をまたぐ範囲では、2日分から集めて時間の順に並べる', () => {
    const all = [
      reading('2020-11-06', '00:04', 190),
      reading('2020-11-05', '17:00', 150),
      reading('2020-11-05', '23:56', 180),
      reading('2020-11-06', '19:00', 120),
      reading('2020-11-05', '19:05', 240),
    ]
    const picked = readingsInWindow(all, { date: '2020-11-05', start: 18 })
    expect(picked.map((r) => `${r.date} ${r.time}`)).toEqual([
      '2020-11-05 19:05',
      '2020-11-05 23:56',
      '2020-11-06 00:04',
    ])
  })

  it('記録がなければ空', () => {
    expect(readingsInWindow([], { date: '2020-11-05', start: 6 })).toEqual([])
  })
})

describe('midnightIn: 日付が変わる位置', () => {
  it.each([
    [0, null],
    [6, 1080],
    [12, 720],
    [18, 360],
  ] as const)('%i時からの範囲では %s', (start, expected) => {
    expect(midnightIn({ date: '2020-11-05', start })).toBe(expected)
  })
})

describe('offsetInWindow: グラフの横の位置', () => {
  it('範囲の日はその日の時刻から、翌日は 1440 分を足して、開始時刻を引く', () => {
    expect(offsetInWindow(reading('2020-11-05', '19:05', 100), { date: '2020-11-05', start: 18 })).toBe(65)
    expect(offsetInWindow(reading('2020-11-06', '01:30', 100), { date: '2020-11-05', start: 18 })).toBe(450)
    expect(offsetInWindow(reading('2020-11-05', '08:00', 100), { date: '2020-11-05', start: 0 })).toBe(480)
  })
})
