import { describe, expect, it } from 'bun:test'
import type { Note } from '../../shared/readings/types'
import type { Records } from '../../shared/store/records'
import { autoReading } from '../../testing/readings'
import { latestOf, replaceChecks } from './replace'

const note = (date: string, time: string): Note => ({ date, time, insulin: [], meals: [], memos: ['x'] })
const ok = (owner: string, readings = [autoReading('2026-04-10', '07:00', 100)], notes: Note[] = []) =>
  ({ kind: 'ok', demo: false, owner, readings, notes }) satisfies Records

describe('latestOf', () => {
  it('血糖値と値のない記録のうち、遅いほうの日時', () => {
    expect(latestOf(ok('A', [autoReading('2026-04-10', '07:00', 100)], [note('2026-04-10', '21:00')]))).toBe(
      '2026-04-10 21:00',
    )
    expect(latestOf(ok('A', [autoReading('2026-04-11', '01:00', 100)], [note('2026-04-10', '21:00')]))).toBe(
      '2026-04-11 01:00',
    )
  })

  it('記録が1件もなければ undefined', () => {
    expect(latestOf(ok('A', [], []))).toBeUndefined()
  })
})

describe('replaceChecks（置き換える前に確かめること）', () => {
  it('同じ生成者で、同じか新しい日までの記録なら、確かめずに置き換える', () => {
    expect(replaceChecks(ok('A'), ok('A'))).toStrictEqual([])
    expect(replaceChecks(ok('A'), ok('A', [autoReading('2026-04-11', '07:00', 100)]))).toStrictEqual([])
  })

  it('生成者が前と違えば、前と今の名前を出す', () => {
    expect(replaceChecks(ok('A'), ok('B'))).toStrictEqual([{ kind: 'owner', before: 'A', after: 'B' }])
  })

  it('今の記録より前の日時までしか入っていなければ、前と今の最後の日を出す', () => {
    const current = ok('A', [autoReading('2026-04-10', '07:00', 100)])
    expect(replaceChecks(current, ok('A', [autoReading('2026-04-10', '06:59', 100)]))).toStrictEqual([
      { kind: 'older', before: '2026-04-10', after: '2026-04-10' },
    ])
    expect(replaceChecks(current, ok('A', [], []))).toStrictEqual([
      { kind: 'older', before: '2026-04-10', after: undefined },
    ])
  })

  it('今の記録が1件もなければ、古さは確かめない。両方あれば両方出す', () => {
    expect(replaceChecks(ok('A', [], []), ok('A', [], []))).toStrictEqual([])
    expect(replaceChecks(ok('A', [autoReading('2026-04-10', '07:00', 100)]), ok('B', [], []))).toStrictEqual([
      { kind: 'owner', before: 'A', after: 'B' },
      { kind: 'older', before: '2026-04-10', after: undefined },
    ])
  })
})
