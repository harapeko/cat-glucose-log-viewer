import { describe, expect, it } from 'bun:test'
import { csv } from '../../testing/libreCsv'
import { addDays, toMinutes } from '../readings/date'
import { recordsFromText } from '../store/records'
import { DEMO_DAYS, DEMO_START, demoCsv, isDemoCsv } from './demoCsv'

const demo = () => {
  const records = recordsFromText(demoCsv())
  if (records.kind !== 'ok') throw new Error('DEMO の CSV を読めません')
  return records
}

describe('DEMO の記録', () => {
  it('本物と同じ読み方で読め、DEMO だと分かる。何回作っても同じ', () => {
    expect(demo().demo).toBe(true)
    expect(demoCsv()).toBe(demoCsv())
    expect(isDemoCsv(csv())).toBe(false)
  })

  it('決めた日数の記録があり、月の終わりの日で終わる', () => {
    const { readings, notes } = demo()
    const last = addDays(DEMO_START, DEMO_DAYS - 1)
    expect(new Set(readings.map((r) => r.date)).size).toBe(DEMO_DAYS)
    expect([readings[0]?.date, readings.at(-1)?.date]).toEqual([DEMO_START, last])
    expect(addDays(last, 1).endsWith('-01')).toBe(true)
    expect(notes.flatMap((n) => n.insulin)).toHaveLength(DEMO_DAYS * 2)
    expect(notes.flatMap((n) => n.meals)).toHaveLength(DEMO_DAYS * 2)
  })

  it('値は、低めの印を試せるが低血糖（60 未満）は含まない範囲で、15分で大きく飛ばない', () => {
    const autos = demo().readings.filter((r) => r.kind === 'auto')
    const values = autos.map((r) => r.value)
    expect(Math.min(...values)).toBeGreaterThanOrEqual(60)
    expect(Math.min(...values)).toBeLessThan(80)
    expect(Math.max(...values)).toBeLessThan(400)
    const steps = autos.slice(1).flatMap((r, i) => {
      const before = autos[i]
      // センサーを替えて記録が空いた所は比べない
      const next = before?.date === r.date && toMinutes(r.time) - toMinutes(before.time) === 15
      return next ? [Math.abs(r.value - before.value)] : []
    })
    expect(Math.max(...steps)).toBeLessThan(45)
  })

  it('インスリンの量は、どの回も同じ', () => {
    const units = demo().notes.flatMap((n) => n.insulin.flatMap((i) => i.units))
    expect(new Set(units)).toEqual(new Set([1]))
  })
})
