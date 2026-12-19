import { describe, expect, it } from 'bun:test'
import { careMarks } from './care'
import type { Note } from './types'

const note = (time: string, parts: Partial<Pick<Note, 'insulin' | 'meals' | 'memos'>>): Note => ({
  date: '2020-11-05',
  time,
  insulin: [],
  meals: [],
  memos: [],
  ...parts,
})

describe('careMarks（食事とインスリンの時刻）', () => {
  it('食事・インスリンの記録がある時刻だけを出し、同じ時刻に両方あれば両方出す', () => {
    expect(
      careMarks([
        note('07:00', { meals: [{ amounts: [] }] }),
        note('08:00', { insulin: [{ units: [5] }], meals: [{ amounts: [] }, { amounts: [] }] }),
        note('09:00', { memos: ['食事30g'] }),
      ]),
    ).toStrictEqual([
      { kind: 'meal', date: '2020-11-05', time: '07:00' },
      { kind: 'meal', date: '2020-11-05', time: '08:00' },
      { kind: 'insulin', date: '2020-11-05', time: '08:00' },
    ])
  })
})
