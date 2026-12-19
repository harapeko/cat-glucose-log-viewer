import { describe, expect, it } from 'bun:test'
import { ja } from '../i18n/ja'
import { choosePeriod, daysHrefOf, keptForStart, periodLabel } from './periodQuery'

describe('choosePeriod（期間を決める）', () => {
  // 記録は 11/01〜11/18
  const dates = { first: '2020-11-01', latest: '2020-11-18' }

  it('何も指定がなければ、記録の最後の日までの14日間（14日間のタブを選んだのと同じ）', () => {
    expect(choosePeriod({}, dates)).toStrictEqual({ start: '2020-11-05', end: '2020-11-18', days: 14, option: 14 })
  })

  it('記録が14日より短くても、最後の日までの14日間', () => {
    expect(choosePeriod({}, { first: '2020-11-15', latest: '2020-11-18' })).toMatchObject({ start: '2020-11-05' })
  })

  it('いつから（?start=）を選べば、その日から最後の日まで（11/09〜11/18 は10日間）', () => {
    expect(choosePeriod({ start: '2020-11-09' }, dates)).toStrictEqual({
      start: '2020-11-09',
      end: '2020-11-18',
      days: 10,
    })
  })

  it('いつからが最後の日ちょうどなら1日、最後の日より後なら使わず14日間', () => {
    expect(choosePeriod({ start: '2020-11-18' }, dates)).toMatchObject({ start: '2020-11-18', days: 1 })
    expect(choosePeriod({ start: '2020-11-19' }, dates)).toMatchObject({ start: '2020-11-05', days: 14, option: 14 })
  })

  it('いつからが記録の最初より前なら、記録の最初の日から（10/31 → 11/01）', () => {
    expect(choosePeriod({ start: '2020-10-31' }, dates)).toMatchObject({ start: '2020-11-01', days: 18 })
    expect(choosePeriod({ start: '2000-01-01' }, dates)).toMatchObject({ start: '2020-11-01', days: 18 })
  })

  it.each(['2026-13-01', '2026-02-30', 'abc', ''])('日付として読めない ?start=%s は使わず、14日間', (start) => {
    expect(choosePeriod({ start }, dates)).toMatchObject({ start: '2020-11-05', end: '2020-11-18', option: 14 })
  })

  it('日数（?days=）があれば、いつからより日数を使う', () => {
    expect(choosePeriod({ days: '7', start: '2020-11-13' }, dates)).toStrictEqual({
      start: '2020-11-12',
      end: '2020-11-18',
      days: 7,
      option: 7,
    })
  })

  it('決まった日数でない ?days= は使わない', () => {
    expect(choosePeriod({ days: '5' }, dates)).toMatchObject({ start: '2020-11-05', days: 14 })
  })

  it('最後の日を ?end= で選べば、その日まで（いつからもその日以前で選ぶ）', () => {
    expect(choosePeriod({ end: '2020-11-10' }, dates)).toStrictEqual({
      start: '2020-10-28',
      end: '2020-11-10',
      days: 14,
      option: 14,
    })
    expect(choosePeriod({ start: '2020-11-03', end: '2020-11-10' }, dates)).toMatchObject({
      start: '2020-11-03',
      days: 8,
    })
    // 11/12 は最後の日 11/10 より後なので使わない
    expect(choosePeriod({ start: '2020-11-12', end: '2020-11-10' }, dates)).toMatchObject({ option: 14 })
  })

  it('最後の日が記録の最後より後なら、記録の最後の日まで（何十年分の期間を作らない）', () => {
    expect(choosePeriod({ end: '2099-12-31' }, dates).end).toBe('2020-11-18')
    expect(choosePeriod({ end: '2020-11-17' }, dates).end).toBe('2020-11-17')
  })

  it('最後の日が記録の最初より前なら、いつからは最後の日の1日だけ', () => {
    expect(choosePeriod({ start: '2020-10-01', end: '2020-10-20' }, dates)).toStrictEqual({
      start: '2020-10-20',
      end: '2020-10-20',
      days: 1,
    })
  })
})

describe('リンク先とフォームのクエリ', () => {
  const url = 'http://localhost/daily?view=period&days=14&start=2020-11-09&end=2020-11-18'

  it('日数のタブは、いつからの指定を外して日数を入れる（ほかの指定は残す）', () => {
    expect(daysHrefOf(url)(30)).toBe('/daily?view=period&days=30&end=2020-11-18')
    expect(daysHrefOf('http://localhost/history')(7)).toBe('/history?days=7')
  })

  it('いつからの欄は、日数といつから以外の指定を持ち回る', () => {
    expect(keptForStart(url)).toStrictEqual({ view: 'period', end: '2020-11-18' })
    expect(keptForStart('http://localhost/daily?view=period&days=7')).toStrictEqual({ view: 'period' })
  })
})

describe('periodLabel（見出しの期間）', () => {
  it('初日〜最終日と日数を書く。同じ年なら終わりの年は省き、1日だけならその日だけ', () => {
    expect(periodLabel({ start: '2020-11-05', end: '2020-11-18', days: 14 }, ja)).toBe(
      '2020年11月5日〜11月18日（14日間）',
    )
    expect(periodLabel({ start: '2020-12-30', end: '2021-01-05', days: 7 }, ja)).toBe(
      '2020年12月30日〜2021年1月5日（7日間）',
    )
    expect(periodLabel({ start: '2020-11-05', end: '2020-11-05', days: 1 }, ja)).toBe('2020年11月5日（1日間）')
  })
})
