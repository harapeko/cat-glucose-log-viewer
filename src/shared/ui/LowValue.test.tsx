import { describe, expect, it } from 'bun:test'
import { renderPart } from '../../testing/render'
import { LowValue } from './LowValue'

const html = (value: number) => renderPart(<LowValue value={value} />)
const classOf = async (value: number) => /class="([^"]+)"/.exec(await html(value))?.[1]

describe('LowValue（低めの値の印と色）', () => {
  it.each([
    [20, '▼'],
    [59, '▼'], // 60未満 → ▼
    [60, '▽'], // 60〜79 → ▽
    [79, '▽'],
  ])('%i には %s を付け、範囲の色の太字にする（色はクラスで付ける）', async (value, mark) => {
    const text = await html(value)
    expect(text).toMatch(new RegExp(`<strong class="[^"]+" title="[^"]+">${mark}${value}</strong>`))
    expect(text).not.toContain('style=')
  })

  it('低血糖とそれより上で、色のクラスを分ける', async () => {
    expect(await classOf(59)).not.toBe(await classOf(60))
    expect(await classOf(59)).toBe(await classOf(20))
  })

  it.each([80, 150, 300, 301, 600])('%i（80以上）には印も色も付けない', async (value) => {
    expect(await html(value)).toBe(String(value))
  })

  it('ツールチップに範囲の名前を出す', async () => {
    expect(await html(59)).toContain('title="60未満"')
    expect(await html(79)).toContain('title="60–79"')
  })
})
