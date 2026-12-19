import { describe, expect, it } from 'bun:test'
import { isPeriodDays, makePeriod, makeRange, weeksIn } from './period'

describe('makePeriod', () => {
  it('最終日を含めて days 日分さかのぼり、選んだタブを option に持つ', () => {
    expect(makePeriod(7, '2026-11-05')).toEqual({ days: 7, start: '2026-10-30', end: '2026-11-05', option: 7 })
    expect(makePeriod(90, '2026-11-05').start).toBe('2026-08-08')
  })
})

describe('isPeriodDays', () => {
  it.each([7, 14, 30, 90])('%i 日は選べる', (d) => expect(isPeriodDays(d)).toBe(true))
  it.each([0, 1, 8, 31, Number.NaN])('%s 日は選べない', (d) => expect(isPeriodDays(d)).toBe(false))
})

describe('makeRange（いつからで選んだ期間）', () => {
  it('初日から最終日までの日数を、両端を含めて数える（11/5〜11/18 は14日間、同じ日なら1日間、月をまたいでも数える）', () => {
    expect(makeRange('2026-11-05', '2026-11-18')).toStrictEqual({ days: 14, start: '2026-11-05', end: '2026-11-18' })
    expect(makeRange('2026-11-18', '2026-11-18').days).toBe(1)
    expect(makeRange('2026-10-30', '2026-11-02').days).toBe(4)
  })
})

describe('weeksIn（期間がかかる週）', () => {
  it('月曜〜日曜の週に分け、期間の端の週は期間に入る日だけにする（2026-11-04 は水曜、11-16 は月曜）', () => {
    expect(weeksIn('2026-11-04', '2026-11-16')).toStrictEqual([
      { start: '2026-11-04', end: '2026-11-08' },
      { start: '2026-11-09', end: '2026-11-15' },
      { start: '2026-11-16', end: '2026-11-16' },
    ])
  })

  it('月曜に始まり日曜に終わる期間は、そのままの週になる。1日だけでも1週', () => {
    expect(weeksIn('2026-11-09', '2026-11-15')).toStrictEqual([{ start: '2026-11-09', end: '2026-11-15' }])
    expect(weeksIn('2026-11-15', '2026-11-15')).toStrictEqual([{ start: '2026-11-15', end: '2026-11-15' }])
  })
})
