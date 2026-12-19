import { describe, expect, it } from 'bun:test'
import { ja } from '../../shared/i18n/ja'
import { stepLabel } from '../../shared/readings/bandLabel'
import type { RangeStep } from '../../shared/readings/rangeSteps'
import { autoReading } from '../../testing/readings'
import { calcTimeInRange, toPercent, weeklyTimeInRange } from './calcTimeInRange'

// 範囲の境目のすぐ内側と外側の値（全7件、最高 301）
const FIXTURE_READINGS = [301, 120, 200, 150, 300, 79, 55].map((value, i) =>
  autoReading('2020-11-05', `0${i}:00`, value),
)
const label = (step: RangeStep) => stepLabel(step, ja)
const stepsOf = (week: { steps: { step: RangeStep; count: number; percent: number }[] } | undefined) =>
  week?.steps.map((s) => [label(s.step), s.count, s.percent])

describe('toPercent', () => {
  it('記録がなければ0', () => expect(toPercent(0, 0)).toBe(0))
  it('四捨五入する（0.5 は切り上げ）', () => {
    expect(toPercent(2, 7)).toBe(29) // 28.57
    expect(toPercent(1, 7)).toBe(14) // 14.29
    expect(toPercent(1, 8)).toBe(13) // 12.5
    expect(toPercent(1, 3)).toBe(33) // 33.33
  })
  it('全部なら100、なければ0', () => {
    expect(toPercent(5, 5)).toBe(100)
    expect(toPercent(0, 5)).toBe(0)
  })
})

describe('calcTimeInRange', () => {
  it('範囲ごとの件数と割合を、高い順に返す', () => {
    // FIXTURE: 301 → 高い / 120,200,150,300 → 範囲内 / 79 → 低め / 55 → 低血糖（全7件）
    const result = calcTimeInRange(FIXTURE_READINGS)
    expect(result.total).toBe(7)
    expect(result.rows.map((r) => [r.band, r.count, r.percent])).toEqual([
      ['high', 1, 14],
      ['inRange', 4, 57],
      ['low', 1, 14],
      ['hypo', 1, 14],
    ])
  })

  it('100 ずつの段ごとの件数と割合も返す。段は記録の最高値に合わせる', () => {
    // FIXTURE: 301 → 301–400 / 300 → 201–300 / 120,200,150 → 101–200 / 79 → 60–79 / 55 → 60未満（全7件、最高 301）
    const result = calcTimeInRange(FIXTURE_READINGS)
    expect(result.steps.map((s) => [label(s.step), s.count, s.percent])).toEqual([
      ['301–400', 1, 14],
      ['201–300', 1, 14],
      ['101–200', 3, 43], // 3/7 = 42.86
      ['80–100', 0, 0],
      ['60–79', 1, 14],
      ['60未満', 1, 14],
    ])
  })

  it('段の上の端は、渡された記録全体の最高値に合わせる（期間の記録より高い値があれば、その段まで出す）', () => {
    const top = calcTimeInRange(FIXTURE_READINGS, 489).steps[0]?.step
    expect(top && label(top)).toBe('401–500')
  })

  it('同じ件数の範囲は、並び順に関係なく同じ割合になる', () => {
    const percents = calcTimeInRange(FIXTURE_READINGS)
      .rows.filter((r) => r.count === 1)
      .map((r) => r.percent)
    expect(new Set(percents).size).toBe(1)
  })

  it('記録がなければすべて0', () => {
    const result = calcTimeInRange([])
    expect(result.total).toBe(0)
    expect(result.rows.every((r) => r.count === 0 && r.percent === 0)).toBe(true)
  })
})

describe('weeklyTimeInRange（週ごとの割合）', () => {
  // 期間 11/04（水）〜11/16（月）。週は 11/02〜11/08（期間に入るのは 11/04〜）、11/09〜11/15、11/16〜（期間に入るのは 11/16 だけ）
  // 1週目: 55・120・200・79 → 60未満 25%・60–79 25%・80–300 50%
  // 2週目: 記録なし。3週目: 301・300 → 301以上 50%・80–300 50%
  const list = [
    autoReading('2020-11-03', '08:00', 999), // 期間の外
    autoReading('2020-11-04', '07:30', 55),
    autoReading('2020-11-04', '12:10', 120),
    autoReading('2020-11-08', '21:45', 200),
    autoReading('2020-11-08', '23:59', 79),
    autoReading('2020-11-16', '08:00', 301),
    autoReading('2020-11-16', '09:00', 300),
    autoReading('2020-11-17', '08:00', 50), // 期間の外
  ]
  const weeks = weeklyTimeInRange(list, '2020-11-04', '2020-11-16')
  const percents = (i: number) => Object.fromEntries((weeks[i]?.rows ?? []).map((r) => [r.band, r.percent]))

  it('月曜〜日曜の週ごとに、期間に入る日だけで数える（記録のない週も出す）', () => {
    expect(weeks.map((w) => [w.start, w.end, w.total])).toStrictEqual([
      ['2020-11-04', '2020-11-08', 4],
      ['2020-11-09', '2020-11-15', 0],
      ['2020-11-16', '2020-11-16', 2],
    ])
  })

  it('目安の4段の割合を出す', () => {
    expect(percents(0)).toStrictEqual({ high: 0, inRange: 50, low: 25, hypo: 25 })
    expect(percents(1)).toStrictEqual({ high: 0, inRange: 0, low: 0, hypo: 0 })
    expect(percents(2)).toStrictEqual({ high: 50, inRange: 50, low: 0, hypo: 0 })
  })
})

describe('weeklyTimeInRange の 100 ずつの段', () => {
  // 期間 11/04〜11/16。1週目: 55・120・450（3件）、2週目: 記録なし、3週目: 301・300（2件）。期間の最高は 450
  const list = [
    autoReading('2020-11-04', '07:30', 55),
    autoReading('2020-11-04', '12:10', 120),
    autoReading('2020-11-08', '21:45', 450),
    autoReading('2020-11-16', '08:00', 301),
    autoReading('2020-11-16', '09:00', 300),
  ]

  it('どの週も、期間の最高値 450 を含む 401–500 までの同じ段で数える（3週目だけなら 301–400 まで）', () => {
    const weeks = weeklyTimeInRange(list, '2020-11-04', '2020-11-16')
    // 1週目: 3件ずつ1件 → 1/3 = 33%
    expect(stepsOf(weeks[0])).toStrictEqual([
      ['401–500', 1, 33],
      ['301–400', 0, 0],
      ['201–300', 0, 0],
      ['101–200', 1, 33],
      ['80–100', 0, 0],
      ['60–79', 0, 0],
      ['60未満', 1, 33],
    ])
    expect(stepsOf(weeks[1])?.map(([name, count]) => `${name}:${count}`)).toStrictEqual([
      '401–500:0',
      '301–400:0',
      '201–300:0',
      '101–200:0',
      '80–100:0',
      '60–79:0',
      '60未満:0',
    ])
    // 3週目: 301 → 301–400、300 → 201–300（2件ずつ1件 → 50%）
    expect(stepsOf(weeks[2])).toStrictEqual([
      ['401–500', 0, 0],
      ['301–400', 1, 50],
      ['201–300', 1, 50],
      ['101–200', 0, 0],
      ['80–100', 0, 0],
      ['60–79', 0, 0],
      ['60未満', 0, 0],
    ])
  })

  it('記録全体の最高値（scaleMax）が期間より高ければ、その段まで出す', () => {
    const weeks = weeklyTimeInRange(list, '2020-11-04', '2020-11-16', 600)
    expect(weeks.map((w) => (w.steps[0] ? label(w.steps[0].step) : undefined))).toStrictEqual([
      '501–600',
      '501–600',
      '501–600',
    ])
  })
})
