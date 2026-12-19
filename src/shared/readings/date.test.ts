import { describe, expect, it } from 'bun:test'
import { addDays, isDateString, isTimeString, toMinutes, weekStartOf } from './date'

describe('isDateString', () => {
  it.each(['2026-04-03', '2024-02-29', '2000-01-01', '2099-12-31'])('%s は日付として正しい', (value) => {
    expect(isDateString(value)).toBe(true)
  })

  it.each([
    '2026-02-30',
    '2025-02-29',
    '2026-13-01',
    '2026-1-5',
    '20260403',
    'x2026-04-03',
    '2026-04-03x',
    '0000-01-01',
    '1999-12-31',
    '2100-01-01',
    '',
    undefined,
    20260403,
  ])('%p は日付ではない', (value) => {
    expect(isDateString(value)).toBe(false)
  })
})

describe('isTimeString', () => {
  it.each(['00:00', '09:05', '23:59'])('%s は時刻として正しい', (value) => {
    expect(isTimeString(value)).toBe(true)
  })

  it.each(['24:00', '9:05', '12:60', '12:5', 'x12:34', '12:345', '', undefined, 1234])('%p は時刻ではない', (value) => {
    expect(isTimeString(value)).toBe(false)
  })
})

describe('addDays', () => {
  it('月と年をまたいで日付を進め、戻せる', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2024-03-01', -1)).toBe('2024-02-29')
    expect(addDays('2026-04-03', -6)).toBe('2026-03-28')
  })
})

describe('toMinutes', () => {
  it('0:00 からの分数にする', () => {
    expect(toMinutes('00:00')).toBe(0)
    expect(toMinutes('03:00')).toBe(180)
    expect(toMinutes('23:59')).toBe(1439)
  })
})

describe('weekStartOf', () => {
  // 2026-11-02 は月曜日、2026-11-08 は日曜日
  it.each([
    ['2026-11-02', '2026-11-02'], // 月曜日はその日
    ['2026-11-05', '2026-11-02'],
    ['2026-11-08', '2026-11-02'], // 日曜日は前の月曜日
    ['2026-11-09', '2026-11-09'],
    ['2026-11-01', '2026-10-26'], // 月をまたぐ
    ['2027-01-01', '2026-12-28'], // 年をまたぐ（2027-01-01 は金曜日）
  ])('%s の週は %s から', (date, monday) => expect(weekStartOf(date)).toBe(monday))
})
