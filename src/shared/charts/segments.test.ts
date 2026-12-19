import { describe, expect, it } from 'bun:test'
import { reading } from '../../testing/readings'
import { toMinutes } from '../readings/date'
import { gapsBetween, MAX_GAP_MINUTES, splitByGap } from './segments'

const at = (time: string) => reading('2020-11-05', time, 100)
const times = (segments: ReturnType<typeof splitByGap>) => segments.map((s) => s.map((r) => r.time))

describe('splitByGap', () => {
  it('記録がなければ区切りもない', () => expect(splitByGap([])).toEqual([]))

  it(`ちょうど${MAX_GAP_MINUTES}分の間隔はつなぎ、1分でも超えたら区切る`, () => {
    expect(times(splitByGap([at('09:00'), at('12:00'), at('15:01')]))).toEqual([['09:00', '12:00'], ['15:01']])
  })

  it('区切りが複数あっても順番を保つ', () => {
    expect(times(splitByGap([at('00:00'), at('04:00'), at('04:10'), at('20:00')]))).toEqual([
      ['00:00'],
      ['04:00', '04:10'],
      ['20:00'],
    ])
  })

  it('日をまたぐときは、渡した位置（範囲の始まりからの分）で間隔を測る', () => {
    // 18時からの範囲: 22:00 → 翌 03:00 は5時間あいているので区切る。23:56 → 翌 00:04 はつなぐ
    const late = [reading('2020-11-05', '22:00', 100), reading('2020-11-06', '03:00', 100)]
    const near = [reading('2020-11-05', '23:56', 100), reading('2020-11-06', '00:04', 100)]
    // 11/5 18:00 から数えた分（日内グラフの「18時から」と同じ数え方）
    const minutesOf = (r: (typeof late)[number]) =>
      r.date === '2020-11-05' ? toMinutes(r.time) - 18 * 60 : toMinutes(r.time) + 6 * 60
    expect(splitByGap(late, MAX_GAP_MINUTES, minutesOf)).toHaveLength(2)
    expect(splitByGap(near, MAX_GAP_MINUTES, minutesOf)).toHaveLength(1)
  })
})

describe('gapsBetween', () => {
  const a = reading('2020-11-05', '07:00', 100)
  const b = reading('2020-11-05', '08:00', 110)
  const c = reading('2020-11-05', '12:00', 120)
  const d = reading('2020-11-05', '18:00', 130)

  it('区切りが1つ以下なら、切れ目はない', () => {
    expect(gapsBetween([])).toStrictEqual([])
    expect(gapsBetween([[a, b]])).toStrictEqual([])
  })

  it('前の区切りの最後と、次の区切りの最初を組にする', () => {
    expect(gapsBetween([[a, b], [c], [d]])).toStrictEqual([
      [b, c],
      [c, d],
    ])
  })

  it('点のない区切りとの間には、点線を引かない（端の点がないので）', () => {
    expect(gapsBetween([[a], [], [d]])).toStrictEqual([])
  })
})
