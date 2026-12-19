import { describe, expect, it } from 'bun:test'
import { auto, csv, memo, OWNER, scan } from '../../testing/libreCsv'
import { type CsvStore, memoryCsvStore } from './csvStore'
import { createRecordLoader } from './records'

/** load を呼んだ回数を数える置き場所 */
const countingStore = (store: CsvStore) => {
  const counter = { loads: 0 }
  const counted: CsvStore = {
    load: (slot) => {
      counter.loads += 1
      return store.load(slot)
    },
    save: (text, slot) => store.save(text, slot),
    remove: (slot) => store.remove(slot),
    clear: () => store.clear(),
  }
  return { store: counted, counter }
}

describe('createRecordLoader（置き場所の CSV から記録を読む）', () => {
  it('まだ CSV がなければ none', async () => {
    expect(await createRecordLoader(memoryCsvStore())()).toStrictEqual({ kind: 'none' })
  })

  it('CSV があれば、生成者と血糖値の記録と値のない記録を返す', async () => {
    const text = csv(auto('2026-04-10 07:15', '182'), scan('2026-04-10 07:20', '175'), memo('2026-04-10 08:00', '缶詰'))
    expect(await createRecordLoader(memoryCsvStore(text))()).toStrictEqual({
      kind: 'ok',
      demo: false,
      owner: OWNER,
      readings: [
        { date: '2026-04-10', time: '07:15', value: 182, kind: 'auto' },
        { date: '2026-04-10', time: '07:20', value: 175 },
      ],
      notes: [{ date: '2026-04-10', time: '08:00', insulin: [], meals: [], memos: ['缶詰'] }],
    })
  })

  it('残してある CSV を今の読み方で読めなければ、理由をつけて unreadable', async () => {
    const text = csv(auto('2026-04-10 7:15', '182'))
    expect(await createRecordLoader(memoryCsvStore(text))()).toStrictEqual({
      kind: 'unreadable',
      problems: [{ kind: 'badTimestamp', row: 3, text: '2026-04-10 7:15' }],
    })
  })

  it('呼ぶたびに置き場所から読み直し、中身が同じなら前に読んだ記録を返す', async () => {
    const { store, counter } = countingStore(memoryCsvStore(csv(auto('2026-04-10 07:15', '182'))))
    const load = createRecordLoader(store)
    const first = await load()
    expect(await load()).toBe(first)
    expect(counter.loads).toBe(2)
  })

  it('消したあと同じ CSV を選び直しても、消す前の解析結果を使い回さない', async () => {
    const text = csv(auto('2026-04-10 07:15', '182'))
    const store = memoryCsvStore(text)
    const load = createRecordLoader(store)
    const first = await load()
    await store.clear()
    expect(await load()).toStrictEqual({ kind: 'none' })
    await store.save(text)
    expect(await load()).not.toBe(first)
  })

  it('置き場所の CSV が置き換わったら、新しい CSV を読む', async () => {
    const store = memoryCsvStore(csv(auto('2026-04-10 07:15', '182')))
    const load = createRecordLoader(store)
    await load()
    await store.save(csv(auto('2026-04-11 07:15', '190')))
    expect(await load()).toMatchObject({ kind: 'ok', readings: [{ date: '2026-04-11', value: 190 }] })
  })
})

describe('memoryCsvStore（タブごとの置き場所）', () => {
  it('残した CSV を返し、新しく残したら置き換える。書かなければ latest', async () => {
    const store = memoryCsvStore()
    expect(await store.load()).toBeUndefined()
    await store.save('a')
    await store.save('b', 'latest')
    expect(await store.load('latest')).toBe('b')
  })

  it('タブを離れたら両方を手放し、遅れて完了した取り込みも残さない', async () => {
    const store = memoryCsvStore('a')
    await store.save('b', 'pending')
    store.close()
    await store.save('c')
    await store.save('d', 'pending')
    expect([await store.load(), await store.load('pending')]).toEqual([undefined, undefined])
  })

  it('確認を待つ CSV は別に残し、1つずつ消すことも、全部消すこともできる', async () => {
    const store = memoryCsvStore('a')
    await store.save('b', 'pending')
    expect([await store.load(), await store.load('pending')]).toEqual(['a', 'b'])
    await store.remove('pending')
    expect([await store.load(), await store.load('pending')]).toEqual(['a', undefined])
    await store.save('b', 'pending')
    await store.clear()
    expect([await store.load(), await store.load('pending')]).toEqual([undefined, undefined])
  })
})
