// 日本語の辞書: 投与と食事の記録のページ
import type { Dictionary } from '../dictionary'

/** 注射前の食事から注射までの間隔（「9分」「1時間」「1時間3分」） */
const gapText = (minutes: number): string => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}分`
  return m === 0 ? `${h}時間` : `${h}時間${m}分`
}
const valueAt = (value: number | undefined, time: string | undefined) =>
  value === undefined || time === undefined ? '—' : `${value}（${time}）`

export const doses: Dictionary['doses'] = {
  title: '投与と食事の記録',
  empty: 'この期間に注射・食事の記録はありません',
  head: {
    day: '日付',
    morning: '朝の注射',
    morningLow: '朝の最低',
    evening: '夜の注射',
    eveningLow: '夜の最低',
    meals: '食べたもの',
  },
  units: (units) => (units.length === 0 ? 'インスリン' : units.map((n) => `${n}単位`).join('・')),
  mealsBefore: '注射前の食事',
  mealBefore: (when, gap) => `${when}（${gap === 0 ? '同時刻' : `${gapText(gap)}前`}）`,
  beforeBoth: (value, time) => `食前・打つ前 ${valueAt(value, time)}`,
  beforeMeal: (value, time) => `食前 ${valueAt(value, time)}`,
  before: (value, time) => `打つ前 ${valueAt(value, time)}`,
  scanMark: ' S',
  untilEnd: '記録の最後まで',
  prevDay: (time) => `前日${time}`,
  nextDay: (time) => `翌${time}`,
  note: ({ eveningHour, lookbackHours, lowestFromHours, beforeMinutes, unit }) =>
    [
      `朝: ${eveningHour}時より前の注射／夜: ${eveningHour}時からの注射。`,
      '単位は、リブレの持効型・超速効型インスリンの欄に入れた数です（どちらの欄でも同じように書き、合計・平均はしません）。',
      `最低: 打って${lowestFromHours}時間後から次の注射までの最小値（スキャンも含む）。`,
      `注射前の食事: 注射の${lookbackHours}時間前から注射まで（前の注射より後）に記録した食事の時刻と、注射の何分前か。同時刻: 注射と同じ時刻に記録した食事（打つ前か後かは分からない）。食べたものの列には、注射の前後の食事をすべて書きます。量は、リブレの『炭水化物（グラム）』の欄に入れた数です。`,
      `食前: 注射前の最初の食事の時刻以前${beforeMinutes}分以内の自動記録。打つ前: 注射の時刻以前${beforeMinutes}分以内の自動記録（どちらも15分ごとの記録）。`,
      '+10:07: 注射から10時間7分後。前日・翌: 注射の前の日・次の日。S: スキャン（手で読み取った値）。',
      `—: 記録なし（打たなかった・食べなかったという意味ではない）。値は ${unit}。`,
    ].join(''),
}
