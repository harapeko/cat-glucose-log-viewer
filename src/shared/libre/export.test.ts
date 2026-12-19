import { describe, expect, it } from 'bun:test'
import { auto, csv, HEADER, LINE1, memo, record, row, scan } from '../../testing/libreCsv'
import { type LibreExportResult, type LibreRecord, readLibreExport } from './export'

const readOk = (records: LibreRecord[]): LibreExportResult => ({
  ok: true,
  value: { owner: 'テスト ユーザー', records },
})

describe('readLibreExport', () => {
  it('1行目の生成者と、自動の記録（0）・スキャン（1）を、日時と値つきで読む', () => {
    expect(readLibreExport(csv(auto('2026-04-10 07:15', '182'), scan('2026-04-10 07:20', '175')))).toStrictEqual({
      ok: true,
      value: {
        owner: 'テスト ユーザー',
        records: [
          { kind: 'auto', date: '2026-04-10', time: '07:15', value: 182 },
          { kind: 'scan', date: '2026-04-10', time: '07:20', value: 175 },
        ],
      },
    })
  })

  it('ほかの記録タイプ（指先の測定・ケトンなど）と、番号でない記録タイプの行は読まない', () => {
    const rows = ['2', '3', '', 'toString', 'constructor'].map((type) => record(type, '2026-04-10 07:15'))
    expect(readLibreExport(csv(...rows))).toStrictEqual({ ok: true, value: { owner: 'テスト ユーザー', records: [] } })
  })

  it('列の順番が違っても、見出しの名前で読む', () => {
    const header = HEADER.toReversed()
    const text = [LINE1, header.join(','), row(auto('2026-04-10 07:15', '182'), header)].join('\n')
    expect(readLibreExport(text)).toStrictEqual({
      ok: true,
      value: { owner: 'テスト ユーザー', records: [{ kind: 'auto', date: '2026-04-10', time: '07:15', value: 182 }] },
    })
  })

  it('先頭に BOM があっても、改行が CRLF でも読む', () => {
    const text = `﻿${csv(auto('2026-04-10 07:15', '182')).replaceAll('\n', '\r\n')}`
    expect(readLibreExport(text)).toStrictEqual({
      ok: true,
      value: { owner: 'テスト ユーザー', records: [{ kind: 'auto', date: '2026-04-10', time: '07:15', value: 182 }] },
    })
  })

  it('生成者の名前は、前後の空白を除いて読む', () => {
    const text = csv().replace('生成者,テスト ユーザー', '生成者, テスト ユーザー ')
    expect(readLibreExport(text)).toStrictEqual({ ok: true, value: { owner: 'テスト ユーザー', records: [] } })
  })

  it.each([
    ['生成者の欄がない', '新しい血糖値データ,生成日,2026-04-10 01:23 UTC'],
    ['名前が空', '新しい血糖値データ,生成日,2026-04-10 01:23 UTC,生成者,'],
    ['名前が空白だけ', '新しい血糖値データ,生成日,2026-04-10 01:23 UTC,生成者, '],
  ])('1行目に生成者の名前がなければ読まない（%s）', (_, line1) => {
    const text = csv(auto('2026-04-10 07:15', '182')).replace(LINE1, line1)
    expect(readLibreExport(text)).toStrictEqual({ ok: false, problems: [{ kind: 'noOwner' }] })
  })

  it('見出しに要る列がなければ、足りない列をすべて返し、記録の行は読まない', () => {
    const missing = new Set(['記録タイプ', '血糖値をスキャンする mg/dL', 'メモ'])
    const header = HEADER.filter((name) => !missing.has(name))
    const text = [LINE1, header.join(','), 'x,y,z'].join('\n')
    expect(readLibreExport(text)).toStrictEqual({
      ok: false,
      problems: [
        { kind: 'missingColumn', column: '記録タイプ' },
        { kind: 'missingColumn', column: '血糖値をスキャンする mg/dL' },
        { kind: 'missingColumn', column: 'メモ' },
      ],
    })
  })

  it('LibreView の CSV でなければ、生成者も列もないと返す', () => {
    expect(readLibreExport('a,b\n1,2\n')).toStrictEqual({
      ok: false,
      problems: [
        { kind: 'noOwner' },
        { kind: 'missingColumn', column: 'タイムスタンプ測定器' },
        { kind: 'missingColumn', column: '記録タイプ' },
        { kind: 'missingColumn', column: '過去のグルコース値 mg/dL' },
        { kind: 'missingColumn', column: '血糖値をスキャンする mg/dL' },
        { kind: 'missingColumn', column: '持効型インスリン値（単位）' },
        { kind: 'missingColumn', column: '超速効型インスリン値（単位）' },
        { kind: 'missingColumn', column: '炭水化物（グラム）' },
        { kind: 'missingColumn', column: '炭水化物（回分）' },
        { kind: 'missingColumn', column: 'メモ' },
      ],
    })
  })

  it('読めない日時や値は、何行目かをすべて返す（飛ばさない）', () => {
    const text = csv(
      auto('2026/04/10 7:15', '182'),
      auto('2026-04-10 07:30', 'HI'),
      scan('2026-04-10 07:31', ''),
      auto('2026-04-10 07:45', '182.5'),
      auto('2026-04-10 08:00', '170'),
      auto('2026-02-30 08:15', '165'),
      auto('2026-04-10 24:00', '160'),
      auto('x2026-04-10 08:30', '155'),
      auto('2026-04-10 08:45:00', '150'),
      auto('2026-04-10 09:00', '-5'),
    )
    expect(readLibreExport(text)).toStrictEqual({
      ok: false,
      problems: [
        { kind: 'badTimestamp', row: 3, text: '2026/04/10 7:15' },
        { kind: 'badValue', row: 4, text: 'HI' },
        { kind: 'badValue', row: 5, text: '' },
        { kind: 'badValue', row: 6, text: '182.5' },
        { kind: 'badTimestamp', row: 8, text: '2026-02-30 08:15' },
        { kind: 'badTimestamp', row: 9, text: '2026-04-10 24:00' },
        { kind: 'badTimestamp', row: 10, text: 'x2026-04-10 08:30' },
        { kind: 'badTimestamp', row: 11, text: '2026-04-10 08:45:00' },
        { kind: 'badValue', row: 12, text: '-5' },
      ],
    })
  })

  it('インスリン（4）は、持効型・超速効型の欄の単位の数を、その順に読む（足さない）', () => {
    const text = csv(
      record('4', '2026-04-10 08:00', { '持効型インスリン値（単位）': '4.0' }),
      record('4', '2026-04-10 08:01', { '超速効型インスリン値（単位）': '1.25' }),
      record('4', '2026-04-10 08:02', { '持効型インスリン値（単位）': '5', '超速効型インスリン値（単位）': '2' }),
      record('4', '2026-04-10 08:03', { '持効型インスリン（数値入力なし）': '1' }),
    )
    expect(readLibreExport(text)).toStrictEqual(
      readOk([
        { kind: 'insulin', date: '2026-04-10', time: '08:00', units: [4] },
        { kind: 'insulin', date: '2026-04-10', time: '08:01', units: [1.25] },
        { kind: 'insulin', date: '2026-04-10', time: '08:02', units: [5, 2] },
        { kind: 'insulin', date: '2026-04-10', time: '08:03', units: [] },
      ]),
    )
  })

  it('食事（5）は、グラム・回分の欄の量を、その順に読む', () => {
    const text = csv(
      record('5', '2026-04-10 08:00', { '炭水化物（グラム）': '30' }),
      record('5', '2026-04-10 08:01', { '炭水化物（回分）': '1' }),
      record('5', '2026-04-10 08:02', { '炭水化物（回分）': '2', '炭水化物（グラム）': '12.5' }),
      record('5', '2026-04-10 08:03', { '食事（数値入力なし）': '1' }),
    )
    expect(readLibreExport(text)).toStrictEqual(
      readOk([
        { kind: 'meal', date: '2026-04-10', time: '08:00', amounts: [{ unit: 'g', value: 30 }] },
        { kind: 'meal', date: '2026-04-10', time: '08:01', amounts: [{ unit: 'servings', value: 1 }] },
        {
          kind: 'meal',
          date: '2026-04-10',
          time: '08:02',
          amounts: [
            { unit: 'g', value: 12.5 },
            { unit: 'servings', value: 2 },
          ],
        },
        { kind: 'meal', date: '2026-04-10', time: '08:03', amounts: [] },
      ]),
    )
  })

  it('メモ（6）は前後の空白を除いて読み、「食事30g」と書いてあってもメモのまま（量の欄は読まない）', () => {
    const text = csv(
      memo('2026-04-10 08:00', ' カリカリ '),
      memo('2026-04-10 08:01', '食事30g'),
      memo('2026-04-10 08:02', 'ちゅーる', { '炭水化物（グラム）': '30' }),
    )
    expect(readLibreExport(text)).toStrictEqual(
      readOk([
        { kind: 'memo', date: '2026-04-10', time: '08:00', text: 'カリカリ' },
        { kind: 'memo', date: '2026-04-10', time: '08:01', text: '食事30g' },
        { kind: 'memo', date: '2026-04-10', time: '08:02', text: 'ちゅーる' },
      ]),
    )
  })

  it.each(['', ' ', '_', '＿＿', ' _ ', '＿ _'])('空白と「_」だけのメモは記録にしない（「%s」）', (text) => {
    expect(readLibreExport(csv(memo('2026-04-10 08:00', text)))).toStrictEqual(readOk([]))
  })

  it('インスリン・食事の行のメモは、その記録のあとに別のメモとして読む', () => {
    const text = csv(
      record('4', '2026-04-10 08:00', { '持効型インスリン値（単位）': '4', メモ: '左' }),
      record('5', '2026-04-10 08:01', { '炭水化物（グラム）': '30', メモ: 'カリカリ' }),
    )
    expect(readLibreExport(text)).toStrictEqual(
      readOk([
        { kind: 'insulin', date: '2026-04-10', time: '08:00', units: [4] },
        { kind: 'memo', date: '2026-04-10', time: '08:00', text: '左' },
        { kind: 'meal', date: '2026-04-10', time: '08:01', amounts: [{ unit: 'g', value: 30 }] },
        { kind: 'memo', date: '2026-04-10', time: '08:01', text: 'カリカリ' },
      ]),
    )
  })

  it('読めない量は、何行目のどの欄かをすべて返す。インスリン・食事・メモの行も日時を確かめる', () => {
    const text = csv(
      record('4', '2026-04-10 08:00', { '持効型インスリン値（単位）': 'x4' }),
      record('4', '2026-04-10 08:01', { '超速効型インスリン値（単位）': '.5', '持効型インスリン値（単位）': '4x' }),
      record('5', '2026-04-10 08:02', { '炭水化物（グラム）': '5.', '炭水化物（回分）': '-1' }),
      record('5', '2026-04-10 08:03', { '炭水化物（グラム）': '30' }),
      memo('2026/04/10 8:04', 'カリカリ'),
    )
    expect(readLibreExport(text)).toStrictEqual({
      ok: false,
      problems: [
        { kind: 'badAmount', row: 3, column: '持効型インスリン値（単位）', text: 'x4' },
        { kind: 'badAmount', row: 4, column: '持効型インスリン値（単位）', text: '4x' },
        { kind: 'badAmount', row: 4, column: '超速効型インスリン値（単位）', text: '.5' },
        { kind: 'badAmount', row: 5, column: '炭水化物（グラム）', text: '5.' },
        { kind: 'badAmount', row: 5, column: '炭水化物（回分）', text: '-1' },
        { kind: 'badTimestamp', row: 7, text: '2026/04/10 8:04' },
      ],
    })
  })
})
