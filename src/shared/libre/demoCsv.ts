import { addDays } from '../readings/date'
import { COLUMNS } from './export'

// DEMO で見せる、作り物の記録。値はすべてこのファイルの計算で作り、実際の猫の記録は使わない。
// 本物の CSV と同じ道を通すために、LibreView の CSV の形にする。

/** 1行目。本物の書き出しの1行目とは重ならない文で始め、DEMO の CSV だと見分けるのにも使う */
const FIRST_LINE = 'DEMO 用の作り物の記録,生成者,DEMO'

export const isDemoCsv = (text: string): boolean => text.startsWith(`${FIRST_LINE}\n`)

/** 最初の日と日数。30日間の表示を試せて、最後の月の月別サマリが1か月そろう（10月31日まで） */
export const DEMO_START = '2026-09-27'
export const DEMO_DAYS = 35

/** 注射の時刻（分）と、値が注射の前の高さに戻るまでの長さ（分） */
const INJECTIONS = [7 * 60 + 30, 19 * 60 + 30]
const HALF_DAY = 12 * 60
/** 自動の記録の間隔と、最初の記録の時刻（分） */
const INTERVAL = 15
const FIRST_MINUTE = 3
/** センサーを替えた日（最初の日から数える）と、記録のない時間（分） */
const SENSOR_CHANGES = new Set([13, 27])
const SENSOR_GAP = { from: 10 * 60, to: 12 * 60 }

const MEMOS: Readonly<Record<number, string>> = {
  2: 'よく寝ていた',
  6: 'おもちゃで遊んだ',
  13: 'センサーを替えた',
  17: 'ごはんを少し残した',
  22: 'ひなたぼっこ',
  27: 'センサーを替えた',
  33: 'ブラッシングをした',
}

type Cells = Partial<Record<keyof typeof COLUMNS, string>>

const COLUMN_KEYS = Object.keys(COLUMNS) as (keyof typeof COLUMNS)[]

const line = (cells: Cells) => COLUMN_KEYS.map((key) => cells[key] ?? '').join(',')

const pad = (n: number) => String(n).padStart(2, '0')

const timestamp = (day: number, minute: number) =>
  `${addDays(DEMO_START, day)} ${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`

/** 0 以上 1 未満の、番号ごとに決まったばらつき。何回作っても同じ記録になる */
const scatter = (n: number) => ((n * 7919 + 13) % 101) / 101

/** 血糖値。注射の前がいちばん高く、その6時間あとがいちばん低い波に、半日ごとと記録ごとのばらつきを足す */
const glucoseAt = (day: number, minute: number): string => {
  const sinceMorning = day * 24 * 60 + minute - (INJECTIONS[0] ?? 0)
  const half = Math.floor(sinceMorning / HALF_DAY) + 1
  const phase = (sinceMorning - (half - 1) * HALF_DAY) / HALF_DAY
  // 半日の境目で値が飛ばないよう、高さは前後の半日の間をなめらかにつなぐ
  const top = (n: number) => 225 + 135 * scatter(n)
  const high = top(half) + (top(half + 1) - top(half)) * phase
  const depth = high * (0.35 + 0.4 * scatter(half * 3 + 1))
  const wobble = 10 * (scatter(sinceMorning) - 0.5)
  return String(Math.round(high - depth * Math.sin(Math.PI * phase) ** 2 + wobble))
}

const hasSignal = (day: number, minute: number) =>
  !SENSOR_CHANGES.has(day) || minute < SENSOR_GAP.from || minute >= SENSOR_GAP.to

const autoLines = (day: number) =>
  Array.from({ length: (24 * 60) / INTERVAL }, (_, i) => FIRST_MINUTE + i * INTERVAL)
    .filter((minute) => hasSignal(day, minute))
    .map((minute) => line({ timestamp: timestamp(day, minute), type: '0', auto: glucoseAt(day, minute) }))

/** 食事・スキャン・注射。時刻は日ごとに数分ずらす。単位はいつも同じ数にし、量を変える手本に見えないようにする */
const careLines = (day: number) =>
  INJECTIONS.flatMap((injection, i) => {
    const at = injection + Math.floor(12 * scatter(day * 2 + i))
    return [
      line({ timestamp: timestamp(day, at - 20), type: '5' }),
      line({ timestamp: timestamp(day, at - 5), type: '1', scan: glucoseAt(day, at - 5) }),
      line({ timestamp: timestamp(day, at), type: '4', longActing: '1' }),
    ]
  })

const memoLines = (day: number) => {
  const memo = MEMOS[day]
  return memo === undefined ? [] : [line({ timestamp: timestamp(day, 13 * 60), type: '6', memo })]
}

/** DEMO の CSV */
export const demoCsv = (): string => {
  const days = Array.from({ length: DEMO_DAYS }, (_, day) => day)
  const header = COLUMN_KEYS.map((key) => COLUMNS[key]).join(',')
  const lines = days.flatMap((day) => [...autoLines(day), ...careLines(day), ...memoLines(day)])
  return `${[FIRST_LINE, header, ...lines].join('\n')}\n`
}
