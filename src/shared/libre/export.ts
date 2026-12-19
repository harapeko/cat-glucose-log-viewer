import { isDateString, isTimeString } from '../readings/date'
import type { MealAmount } from '../readings/types'
import { parseCsv } from './csv'

// 日本語の LibreView から書き出した CSV を読む。1行目は書き出しの情報（生成者など）、2行目は見出し、3行目から記録。
// 日時は測定器（スマホ）の時計で書かれたまま読み、変換しない。見ていない形は推測で読まない。

type At = { date: string; time: string }

/** 血糖値。auto: センサーが15分ごとに残した値 / scan: スキャンした値 */
export type LibreGlucose = At & { kind: 'auto' | 'scan'; value: number }
/** インスリン（記録タイプ 4）。units は入れた単位の数（持効型・超速効型の欄の順。数を入れていなければ空） */
export type LibreInsulin = At & { kind: 'insulin'; units: number[] }
/** 食事（記録タイプ 5）。amounts は入れた量（グラム・回分の欄の順。量を入れていなければ空） */
export type LibreMeal = At & { kind: 'meal'; amounts: MealAmount[] }
/** メモ（内容のあるものだけ） */
export type LibreMemo = At & { kind: 'memo'; text: string }

/** CSV から読んだ記録 */
export type LibreRecord = LibreGlucose | LibreInsulin | LibreMeal | LibreMemo

export type LibreExport = {
  /** 1行目の「生成者」（LibreView のアカウントの名前） */
  owner: string
  records: LibreRecord[]
}

/** 読めなかった理由。画面に出す文は辞書で作る。row は CSV の何行目か（1から数える） */
export type LibreProblem =
  | { kind: 'noOwner' }
  | { kind: 'missingColumn'; column: string }
  | { kind: 'badTimestamp'; row: number; text: string }
  | { kind: 'badValue'; row: number; text: string }
  | { kind: 'badAmount'; row: number; column: string; text: string }

export type LibreExportResult = { ok: true; value: LibreExport } | { ok: false; problems: LibreProblem[] }

const OWNER_LABEL = '生成者'

// 列は見出しの名前で探す（列の順番が変わっても読めるように）
export const COLUMNS = {
  timestamp: 'タイムスタンプ測定器',
  type: '記録タイプ',
  auto: '過去のグルコース値 mg/dL',
  scan: '血糖値をスキャンする mg/dL',
  longActing: '持効型インスリン値（単位）',
  rapidActing: '超速効型インスリン値（単位）',
  grams: '炭水化物（グラム）',
  servings: '炭水化物（回分）',
  memo: 'メモ',
} as const
type Column = keyof typeof COLUMNS
type Cell = (column: Column) => string

/** 1行目は書き出しの情報、2行目は見出しなので、記録は3行目から */
const FIRST_RECORD_ROW = 3

const TIMESTAMP_RE = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/
const INTEGER_RE = /^\d+$/
const AMOUNT_RE = /^\d+(\.\d+)?$/
/** 空白と「_」だけのメモは、内容がないとみなす */
const BLANK_MEMO_RE = /^[_＿\s]*$/

/** 1行目の「生成者」の次の欄。なければ空 */
const ownerOf = (line: readonly string[]): string => {
  const at = line.indexOf(OWNER_LABEL)
  return at < 0 ? '' : (line[at + 1] ?? '').trim()
}

const columnIndexes = (header: readonly string[]): Record<Column, number> =>
  Object.fromEntries(
    (Object.keys(COLUMNS) as Column[]).map((column) => [column, header.indexOf(COLUMNS[column])]),
  ) as Record<Column, number>

/** 生成者と列がそろっているか。そろっていなければ、記録の行は読まない */
const formatProblems = (owner: string, index: Record<Column, number>): LibreProblem[] => [
  ...(owner === '' ? [{ kind: 'noOwner' } as const] : []),
  ...(Object.keys(COLUMNS) as Column[])
    .filter((column) => index[column] < 0)
    .map((column) => ({ kind: 'missingColumn', column: COLUMNS[column] }) as const),
]

type Parsed = { records: LibreRecord[]; problems: LibreProblem[] }
type Reader = (cell: Cell, at: At, row: number) => Parsed

/** 量の欄を、書いた順に読む。空の欄は入れていないとみなす */
const readAmounts = <C extends Column>(cell: Cell, columns: readonly C[], row: number) => {
  const filled = columns.filter((column) => cell(column) !== '')
  return {
    values: filled
      .filter((column) => AMOUNT_RE.test(cell(column)))
      .map((column) => ({ column, value: Number(cell(column)) })),
    problems: filled
      .filter((column) => !AMOUNT_RE.test(cell(column)))
      .map((column) => ({ kind: 'badAmount', row, column: COLUMNS[column], text: cell(column) }) as const),
  }
}

/** 行のメモ。内容がなければ記録にしない */
const memoOf = (cell: Cell, at: At): LibreMemo[] => {
  const text = cell('memo').trim()
  return BLANK_MEMO_RE.test(text) ? [] : [{ kind: 'memo', ...at, text }]
}

const glucose =
  (kind: LibreGlucose['kind']): Reader =>
  (cell, at, row) => {
    const value = cell(kind)
    return INTEGER_RE.test(value)
      ? { records: [{ kind, ...at, value: Number(value) }], problems: [] }
      : { records: [], problems: [{ kind: 'badValue', row, text: value }] }
  }

const insulin: Reader = (cell, at, row) => {
  const { values, problems } = readAmounts(cell, ['longActing', 'rapidActing'], row)
  return {
    records: [{ kind: 'insulin', ...at, units: values.map(({ value }) => value) }, ...memoOf(cell, at)],
    problems,
  }
}

const MEAL_UNITS = { grams: 'g', servings: 'servings' } as const

const meal: Reader = (cell, at, row) => {
  const { values, problems } = readAmounts(cell, ['grams', 'servings'], row)
  const amounts = values.map(({ column, value }) => ({ unit: MEAL_UNITS[column], value }))
  return { records: [{ kind: 'meal', ...at, amounts }, ...memoOf(cell, at)], problems }
}

const memo: Reader = (cell, at) => ({ records: memoOf(cell, at), problems: [] })

/** 記録タイプの番号ごとの読み方。これ以外（指先の測定・ケトンなど）は読まない */
const READERS = new Map<string, Reader>([
  ['0', glucose('auto')],
  ['1', glucose('scan')],
  ['4', insulin],
  ['5', meal],
  ['6', memo],
])

const toRecords = (cell: Cell, row: number): Parsed => {
  const read = READERS.get(cell('type'))
  if (read === undefined) return { records: [], problems: [] }
  const timestamp = cell('timestamp')
  const [, date = '', time = ''] = TIMESTAMP_RE.exec(timestamp) ?? []
  if (!isDateString(date) || !isTimeString(time))
    return { records: [], problems: [{ kind: 'badTimestamp', row, text: timestamp }] }
  return read(cell, { date, time }, row)
}

/**
 * LibreView の CSV を読み、生成者と記録（血糖値・インスリン・食事・メモ）を返す。
 * 読めない行があれば、どの行がなぜ読めないかをすべて返す（推測で埋めたり飛ばしたりしない）
 */
export const readLibreExport = (text: string): LibreExportResult => {
  const [line = [], header = [], ...rows] = parseCsv(text)
  const owner = ownerOf(line)
  const index = columnIndexes(header)
  const problems = formatProblems(owner, index)
  if (problems.length > 0) return { ok: false, problems }
  const parsed = rows.map((row, i) => toRecords((column) => row[index[column]] ?? '', FIRST_RECORD_ROW + i))
  const rowProblems = parsed.flatMap((p) => p.problems)
  if (rowProblems.length > 0) return { ok: false, problems: rowProblems }
  return { ok: true, value: { owner, records: parsed.flatMap((p) => p.records) } }
}
