import type { LibreProblem } from '../libre/export'
import { isDemoCsv } from '../libre/demoCsv'
import { readLibreExport } from '../libre/export'
import { notesFromLibre, readingsFromLibre } from '../libre/toReadings'
import { sortReadings } from '../readings/query'
import type { Note, Reading } from '../readings/types'
import type { CsvStore } from './csvStore'

/** 置き場所の CSV から読んだ記録。none: まだ CSV がない / unreadable: 残してある CSV を今の読み方で読めない */
export type Records =
  | { kind: 'none' }
  | { kind: 'unreadable'; problems: LibreProblem[] }
  | { kind: 'ok'; demo: boolean; owner: string; readings: Reading[]; notes: Note[] }
// readings と notes は日時の順。demo は、DEMO の作り物の記録か

/** CSV の中身を読んで記録にする */
export const recordsFromText = (text: string): Exclude<Records, { kind: 'none' }> => {
  const result = readLibreExport(text)
  if (!result.ok) return { kind: 'unreadable', problems: result.problems }
  const { owner, records } = result.value
  return {
    kind: 'ok',
    demo: isDemoCsv(text),
    owner,
    readings: sortReadings(readingsFromLibre(records)),
    notes: notesFromLibre(records),
  }
}

/**
 * 置き場所の CSV を読んで記録にする関数を作る。呼ぶたびに置き場所から読み直す。
 * 中身が前と同じなら、前に読んだ記録をそのまま返す。CSV がなくなったら前の記録も手放す
 */
export const createRecordLoader = (store: CsvStore): (() => Promise<Records>) => {
  let last: { text: string; records: Records } | undefined
  return async () => {
    const text = await store.load('latest')
    if (text === undefined) {
      last = undefined
      return { kind: 'none' }
    }
    if (last?.text !== text) last = { text, records: recordsFromText(text) }
    return last.records
  }
}
