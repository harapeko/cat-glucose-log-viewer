import { describe, expect, it } from 'bun:test'
import { autoReading, reading } from '../../testing/readings'
import { hourlyPattern, patternTop, percentile, runsOf, weeklyPatterns } from './hourlyPattern'

describe('percentile', () => {
  it('値のあいだは線形に補う', () => {
    const sorted = [100, 200, 300, 400]
    // 位置 = (4 - 1) × p
    expect(percentile(sorted, 0)).toBe(100)
    expect(percentile(sorted, 0.05)).toBeCloseTo(115) // 位置 0.15 → 100 + 0.15 × 100
    expect(percentile(sorted, 0.25)).toBeCloseTo(175) // 位置 0.75
    expect(percentile(sorted, 0.5)).toBe(250) // 位置 1.5 → 200 と 300 の真ん中
    expect(percentile(sorted, 0.75)).toBeCloseTo(325) // 位置 2.25
    expect(percentile(sorted, 0.95)).toBeCloseTo(385) // 位置 2.85
    expect(percentile(sorted, 1)).toBe(400)
  })

  it('値が奇数個のとき、中央値は真ん中の値になる', () => {
    expect(percentile([50, 80, 600], 0.5)).toBe(80)
  })

  it('値が1つなら、どのパーセンタイルもその値になる', () => {
    expect(percentile([123], 0.05)).toBe(123)
    expect(percentile([123], 0.95)).toBe(123)
  })
})

describe('hourlyPattern', () => {
  const list = [
    reading('2020-11-05', '08:00', 300),
    reading('2020-11-05', '08:59', 100),
    reading('2020-11-06', '08:30', 200),
    reading('2020-11-06', '09:00', 400),
    reading('2020-11-06', '00:00', 250),
    reading('2020-11-07', '23:59', 350),
  ]

  it('00時台から23時台までの24個に分ける', () => {
    const hours = hourlyPattern(list)
    expect(hours.map((h) => h.hour)).toEqual(Array.from({ length: 24 }, (_, i) => i))
  })

  it('日付をまたいで同じ時の記録をまとめ、件数と日数を数える', () => {
    const at8 = hourlyPattern(list)[8]
    // 08:00 300・08:59 100（11/5）、08:30 200（11/6）→ 3件・2日。09:00 は 9時台
    expect(at8?.count).toBe(3)
    expect(at8?.days).toBe(2)
    // 並べると 100,200,300 → 中央値 200、25% は位置 0.5 → 150、75% は位置 1.5 → 250
    expect(at8?.quantiles).toMatchObject({ p25: 150, p50: 200, p75: 250 })
    expect(at8?.quantiles?.p5).toBeCloseTo(110) // 位置 0.1 → 100 + 0.1 × 100
    expect(at8?.quantiles?.p95).toBeCloseTo(290) // 位置 1.9 → 200 + 0.9 × 100
  })

  it('時刻ごとの数値の表のために、最低と最高も出す（08時台: 100・200・300 → 最低 100・最高 300）', () => {
    const at8 = hourlyPattern(list)[8]
    expect([at8?.low, at8?.high]).toStrictEqual([100, 300])
    expect([hourlyPattern(list)[0]?.low, hourlyPattern(list)[0]?.high]).toStrictEqual([250, 250]) // 1件だけ
  })

  it('境目の時刻は、その時の側に入る（09:00 は 9時台、23:59 は 23時台、00:00 は 0時台）', () => {
    const hours = hourlyPattern(list)
    expect(hours[9]?.quantiles?.p50).toBe(400)
    expect(hours[23]?.quantiles?.p50).toBe(350)
    expect(hours[0]?.quantiles?.p50).toBe(250)
  })

  it('記録のない時は、件数0・日数0・分布なしになる', () => {
    expect(hourlyPattern(list)[12]).toStrictEqual({
      hour: 12,
      count: 0,
      days: 0,
      quantiles: null,
      low: null,
      high: null,
    })
  })
})

describe('runsOf', () => {
  it('記録のない時間で区切り、続いている時間ごとにまとめる', () => {
    // 0時・1時・3時・23時に記録 → [0,1] [3] [23]
    const hours = hourlyPattern([
      reading('2020-11-05', '00:10', 100),
      reading('2020-11-05', '01:10', 110),
      reading('2020-11-05', '03:10', 130),
      reading('2020-11-05', '23:10', 330),
    ])
    expect(runsOf(hours).map((run) => run.map((h) => h.hour))).toEqual([[0, 1], [3], [23]])
  })

  it('記録がなければ空になる', () => {
    expect(runsOf(hourlyPattern([]))).toEqual([])
  })
})

describe('weeklyPatterns（週ごとの日内パターン）', () => {
  // 期間 11/04（水）〜11/16（月）: 1週目 11/04〜11/08 に 08時台 100・200、2週目は記録なし、3週目 11/16 に 08時台 300
  const list = [
    autoReading('2020-11-03', '08:00', 999), // 期間の外
    autoReading('2020-11-04', '08:00', 100),
    autoReading('2020-11-08', '08:15', 200),
    autoReading('2020-11-16', '08:00', 300),
  ]
  const weeks = weeklyPatterns(list, '2020-11-04', '2020-11-16')

  it('週ごとに、期間に入る日の記録だけで1時間ごとの分布を出す（記録のない週も出す）', () => {
    expect(weeks.map((w) => [w.start, w.end, w.count])).toStrictEqual([
      ['2020-11-04', '2020-11-08', 2],
      ['2020-11-09', '2020-11-15', 0],
      ['2020-11-16', '2020-11-16', 1],
    ])
    // 1週目の08時台: 100・200 → 中央値 150、2日・2件
    expect(weeks[0]?.hours[8]).toMatchObject({ count: 2, days: 2, quantiles: { p50: 150 } })
    expect(weeks[1]?.hours.every((h) => h.quantiles === null)).toBe(true)
  })

  it('patternTop: 期間全体と週ごとのグラフの95パーセンタイルのいちばん高い値（縦軸をそろえるため）。記録がなければ 0', () => {
    // 1週目の08時台の95%: 100 + (200−100)×0.95 = 195、3週目は 300 → 300
    expect(patternTop([], weeks)).toBe(300)
    // 期間全体の08時台（100・200・300）の95%: 200 + (300−200)×0.9 = 290。週ごとの 300 のほうが高い
    const all = hourlyPattern(list.filter((r) => r.date >= '2020-11-04' && r.date <= '2020-11-16'))
    expect(patternTop(all, weeks)).toBe(300)
    expect(patternTop(all, [])).toBeCloseTo(290)
    expect(patternTop([], [])).toBe(0)
  })
})
