import { describe, expect, it } from 'bun:test'
import { addMonths, isMonthString, monthCalendar, monthOf, monthRange } from './monthCalendar'

describe('isMonthString', () => {
  it.each(['2026-11', '2026-01', '2026-12', '2000-02'])('%s は月として正しい', (v) =>
    expect(isMonthString(v)).toBe(true),
  )
  it.each(['2026-13', '2026-00', '2026-1', '26-11', '2026-11-01', '', undefined, 202611])('%s は月ではない', (v) =>
    expect(isMonthString(v)).toBe(false),
  )
})

describe('月の計算', () => {
  it('日付の月を取り出す', () => expect(monthOf('2026-11-05')).toBe('2026-11'))

  it.each([
    ['2026-11', 1, '2026-12'],
    ['2026-12', 1, '2027-01'], // 年をまたぐ
    ['2026-01', -1, '2025-12'],
    ['2026-11', -11, '2025-12'],
  ])('%s の %i か月後は %s', (month, n, expected) => expect(addMonths(month, n)).toBe(expected))

  it.each([
    ['2026-11', '2026-11-01', '2026-11-30'],
    ['2026-12', '2026-12-01', '2026-12-31'],
    ['2028-02', '2028-02-01', '2028-02-29'], // うるう年
    ['2027-02', '2027-02-01', '2027-02-28'],
  ])('%s は %s から %s まで', (month, start, end) => expect(monthRange(month)).toEqual({ start, end }))
})

describe('monthCalendar', () => {
  // 2026-11-01 は日曜日、2026-11-30 は月曜日
  const weeks = monthCalendar('2026-11')

  it('月曜始まりで、月の最初の日と最後の日を含む週までを並べる', () => {
    expect(weeks).toHaveLength(6)
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01'])
    expect(weeks[1]?.[0]).toBe('2026-11-02') // 月曜日
    expect(weeks[5]).toEqual(['2026-11-30', null, null, null, null, null, null])
  })

  it('その月の日を1回ずつ、順に並べる', () => {
    const dates = weeks.flat().filter((d): d is string => d !== null)
    expect(dates).toHaveLength(30)
    expect(dates[0]).toBe('2026-11-01')
    expect(dates.at(-1)).toBe('2026-11-30')
  })

  it('月曜日に始まり日曜日に終わる月は、前後に空きがない（2027-02 は 2/1 が月曜日、2/28 が日曜日）', () => {
    const feb = monthCalendar('2027-02')
    expect(feb).toHaveLength(4)
    expect(feb.flat().every((d) => d !== null)).toBe(true)
  })
})
