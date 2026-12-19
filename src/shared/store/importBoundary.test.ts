import { expect, test } from 'bun:test'
import { auto, csv, OWNER, record, scan } from '../../testing/libreCsv'
import { recordsFromText } from './records'

test('複数端末で年をまたぐ記録を、測定器の日時のまま読み取る', () => {
  // 23:56 から翌日 00:03 は7分、00:04 は8分。スキャンは自動記録とは別に残す。
  const text = csv(
    { ...auto('2026-01-01 00:03', '170'), シリアル番号: 'B' },
    auto('2025-12-31 23:56', '172'),
    { ...auto('2026-01-01 00:04', '168'), シリアル番号: 'B' },
    scan('2026-01-01 00:03', '170'),
    record('4', '2026-01-01 00:01'),
    record('5', '2025-12-31 23:59'),
  )
  expect(recordsFromText(text)).toStrictEqual({
    kind: 'ok',
    demo: false,
    owner: OWNER,
    readings: [
      { date: '2025-12-31', time: '23:56', value: 172, kind: 'auto' },
      { date: '2026-01-01', time: '00:03', value: 170 },
      { date: '2026-01-01', time: '00:04', value: 168, kind: 'auto' },
    ],
    notes: [
      { date: '2025-12-31', time: '23:59', meals: [{ amounts: [] }], insulin: [], memos: [] },
      { date: '2026-01-01', time: '00:01', meals: [], insulin: [{ units: [] }], memos: [] },
    ],
  })
})
