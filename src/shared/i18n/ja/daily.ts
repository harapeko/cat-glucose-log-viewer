// 日本語の辞書: 毎日見るページ（履歴・日内グラフ）
import type { Dictionary } from '../dictionary'
import { day, dayWithoutYear } from './dates'

export const history: Dictionary['history'] = {
  title: '履歴',
  source: (minutes) =>
    `15分ごとの自動記録と、リブレのメモ・食事・インスリンの一覧です。メモの行の値は、その時刻の前後${minutes}分以内でいちばん近い自動記録です（スキャンは出しません）。`,
  summary: (autos, notes, average) => `自動記録 ${autos}件・メモ ${notes}件・平均 ${average}`,
  linkSeparator: '・',
  graphLink: 'グラフ',
  valueFrom: (time) => `${time} の自動記録`,
}

export const daily: Dictionary['daily'] = {
  title: '日内グラフ',
  span: (start, end, time) => `${day(start)} ${time} 〜 ${dayWithoutYear(end)} ${time}`,
  windowStarts: '表示の始まり',
  windowStart: (hour) => `${hour}時から`,
  prevDay: '前の日',
  prevDayLink: '‹ 前の日',
  nextDay: '次の日',
  nextDayLink: '次の日 ›',
  pickDate: '日付を選ぶ',
  autoCount: (n) => `15分ごとの記録 ${n}件`,
  noRecordsDay: 'この日の記録はありません',
  noRecordsWindow: '表示中の24時間の記録はありません',
  legend: {
    target: '変動範囲の目安',
    ideal: '理想的な最低値',
    hypo: '明らかな低血糖',
    source: (unit, source) => `（${unit}、${source}）`,
  },
  hypoLine: (n) => `${n} 低血糖`,
  scan: (time, value, unit) => `${time}  ${value} ${unit}（スキャン）`,
  explanation: (gapHours) =>
    `線は15分ごとの自動記録です。最高・最低の数値はスキャンした値も含めて選び、スキャンの値ならその場所に小さな点を置きます。上の端の輪と縦の点線は、メモ・食事・インスリンを付けた時刻です（値の記録が1件もない時間帯は描きません）。${gapHours}時間を超えて記録があいたところは細い点線で結んでいます（その間の値は分かりません）`,
  windowHint: '「18時から」などを選ぶと、その日の夕方から翌日までを続けて表示します（点線が日付の変わり目）',
  views: '見る範囲',
  view: { day: '1日', period: '期間' },
  daySummary: (average, lowest, highest, unit) => `平均 ${average}・最低 ${lowest}・最高 ${highest}（${unit}）`,
  noValues: '値の記録はありません（メモ・食事・インスリンだけの日）',
  notesLabel: 'メモ',
  noRecordsPeriod: 'この期間の記録はありません',
  hourly: { label: '1時間ごとの最高と最低', highest: '最高', lowest: '最低' },
  periodNote: (lowNote, source, omitted) =>
    `1日1枚。平均は15分ごとの自動記録から、最低・最高と1時間ごとの最高・最低はスキャンも含むすべての記録から（表は ${lowNote}）。グラフの背景の緑は猫の目安（${source}）。メモは履歴の欄と同じ内容です。${omitted > 0 ? `記録のない${omitted}日は省いています。` : ''}`,
}
