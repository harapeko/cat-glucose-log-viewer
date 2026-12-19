import { describe, expect, it } from 'bun:test'
import { ceilTo, innerBox, linearScale, MINUTES_PER_DAY, ticks, timeLabel } from './scale'

describe('linearScale', () => {
  it('値の範囲を画面の範囲に変換する（逆向きも可）', () => {
    const y = linearScale(0, 500, 300, 0)
    expect(y(0)).toBe(300)
    expect(y(500)).toBe(0)
    expect(y(250)).toBe(150)
  })

  it('値の範囲が0から始まらなくても変換できる', () => {
    const x = linearScale(50, 150, 0, 100)
    expect(x(50)).toBe(0)
    expect(x(100)).toBe(50)
    expect(x(150)).toBe(100)
  })

  it('1日は1440分', () => expect(MINUTES_PER_DAY).toBe(1440))
})

describe('ceilTo / ticks / innerBox', () => {
  it('step の倍数に切り上げる', () => {
    expect(ceilTo(336, 50)).toBe(350)
    expect(ceilTo(350, 50)).toBe(350)
  })
  it('両端を含む目盛りを作る', () => expect(ticks(50, 200, 50)).toEqual([50, 100, 150, 200]))
  it('余白を除いた描画領域を返す', () =>
    expect(innerBox({ width: 100, height: 50, top: 5, right: 10, bottom: 15, left: 20 })).toEqual({
      x0: 20,
      x1: 90,
      y0: 35,
      y1: 5,
    }))
})

describe('timeLabel', () => {
  it('0時から始まる軸では、左端 00:00・右端 24:00', () => {
    expect(timeLabel(0)).toBe('00:00')
    expect(timeLabel(180)).toBe('03:00')
    expect(timeLabel(MINUTES_PER_DAY)).toBe('24:00')
  })

  it('18時から始まる軸では、18:00 → 00:00（日付が変わる）→ 翌日の 18:00', () => {
    expect(timeLabel(0, 18)).toBe('18:00')
    expect(timeLabel(180, 18)).toBe('21:00')
    expect(timeLabel(360, 18)).toBe('00:00')
    expect(timeLabel(MINUTES_PER_DAY, 18)).toBe('18:00')
  })

  it('6時から始まる軸の右端は、翌日の 06:00', () => {
    expect(timeLabel(MINUTES_PER_DAY, 6)).toBe('06:00')
  })
})
