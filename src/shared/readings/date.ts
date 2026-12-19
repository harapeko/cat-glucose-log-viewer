// 日付は "YYYY-MM-DD"、時刻は "HH:mm" の文字列のまま扱う。
// CSV に書かれた日時をタイムゾーンで変換しないよう、日付の計算はすべて UTC で行う。

/** 2000〜2099年だけを受け付ける（0000年や10000年で、表示やリンクがおかしくならないように） */
const DATE_RE = /^20\d{2}-\d{2}-\d{2}$/
/** 24時間表記の HH:mm */
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

const toUtcDate = (date: string) => new Date(`${date}T00:00:00Z`)

/** 形が YYYY-MM-DD で、実在する日付（2月30日などではない）なら true */
export const isDateString = (value: unknown): value is string => {
  if (typeof value !== 'string' || !DATE_RE.test(value)) return false
  const d = toUtcDate(value)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value)
}

export const isTimeString = (value: unknown): value is string => typeof value === 'string' && TIME_RE.test(value)

export const addDays = (date: string, days: number): string => {
  const d = toUtcDate(date)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** その日を含む週の月曜日（月曜〜日曜を1週とする） */
export const weekStartOf = (date: string): string => addDays(date, -((toUtcDate(date).getUTCDay() + 6) % 7))

/** 曜日の番号（0: 日曜 〜 6: 土曜）。曜日の名前は辞書で書く */
export const weekdayOf = (date: string): number => toUtcDate(date).getUTCDay()

/** "HH:mm" を 0:00 からの分数にする */
export const toMinutes = (time: string): number => {
  const [h = 0, m = 0] = time.split(':').map(Number)
  return h * 60 + m
}
