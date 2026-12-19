import { describe, expect, it } from 'bun:test'
import type { Dictionary } from '../i18n/dictionary'
import { ja } from '../i18n/ja'
import { noteText } from './note'
import type { MealAmount, Note } from './types'

const note = (records: Partial<Pick<Note, 'insulin' | 'meals' | 'memos'>>): Note => ({
  date: '2026-04-10',
  time: '08:00',
  insulin: [],
  meals: [],
  memos: [],
  ...records,
})
const g = (value: number): MealAmount => ({ unit: 'g', value })
const servings = (value: number): MealAmount => ({ unit: 'servings', value })

describe('noteText（値のない記録の書き方）', () => {
  it('メモだけなら、メモだけを書く', () => {
    expect(noteText(note({ memos: ['よく寝ていた'] }), ja)).toBe('よく寝ていた')
  })

  it('食事と同じ時刻のメモは、組み合わせずに添える', () => {
    expect(noteText(note({ meals: [{ amounts: [g(30)] }], memos: ['缶詰'] }), ja)).toBe('食事30g／缶詰')
  })

  it('食事とメモが2つずつあっても組み合わせず、量は記録の順に並べる', () => {
    const text = noteText(note({ meals: [{ amounts: [g(15)] }, { amounts: [g(30)] }], memos: ['缶詰', 'おやつ'] }), ja)
    expect(text).toBe('食事15g・30g／缶詰／おやつ')
  })

  it('持効型・超速効型のどちらの欄の数も「インスリン」と書き、両方あれば並べて足さない', () => {
    expect(noteText(note({ insulin: [{ units: [5, 2] }] }), ja)).toBe('インスリン5単位・2単位')
    expect(noteText(note({ insulin: [{ units: [1.5] }] }), ja)).toBe('インスリン1.5単位')
  })

  it('数や量を入れていない記録も、「インスリン」「食事」と書く', () => {
    expect(noteText(note({ insulin: [{ units: [] }], meals: [{ amounts: [] }] }), ja)).toBe('インスリン／食事')
  })

  it('食事の量は、グラムは「g」、回分は「回分」と書く', () => {
    expect(noteText(note({ meals: [{ amounts: [servings(1)] }] }), ja)).toBe('食事1回分')
    expect(noteText(note({ meals: [{ amounts: [g(12.5), servings(2)] }] }), ja)).toBe('食事12.5g・2回分')
  })

  it('インスリン・食事・メモの順に並べる', () => {
    const text = noteText(note({ memos: ['缶詰'], meals: [{ amounts: [g(30)] }], insulin: [{ units: [5] }] }), ja)
    expect(text).toBe('インスリン5単位／食事30g／缶詰')
  })

  it('同じ種類の記録が2つあれば、数や量を1つの「インスリン」「食事」の後ろに並べる（数のない記録は書き分けない）', () => {
    expect(noteText(note({ insulin: [{ units: [5] }, { units: [2] }] }), ja)).toBe('インスリン5単位・2単位')
    expect(noteText(note({ meals: [{ amounts: [] }, { amounts: [g(30)] }] }), ja)).toBe('食事30g')
    expect(noteText(note({ meals: [{ amounts: [] }, { amounts: [] }] }), ja)).toBe('食事')
  })

  it('書き方とつなぎ方は渡した辞書から取り、並べる順と書く記録は辞書によらず同じ', () => {
    const plain: Dictionary = {
      ...ja,
      note: {
        insulin: (units) => `insulin(${units.join(',')})`,
        meal: (amounts) => `meal(${amounts.map(({ unit, value }) => `${value}${unit}`).join(',')})`,
        join: (parts) => parts.join(' | '),
      },
    }
    const text = noteText(
      note({ memos: ['a'], meals: [{ amounts: [g(30), servings(1)] }], insulin: [{ units: [] }] }),
      plain,
    )
    expect(text).toBe('insulin() | meal(30g,1servings) | a')
    expect(noteText(note({ memos: ['a', 'b'] }), plain)).toBe('a | b')
  })
})
