// 日本語の辞書: 振り返るページ（日内パターン・目標範囲内であった時間・週別サマリ）
import type { Dictionary } from '../dictionary'
import { day, dayWithoutYear, monthDay } from './dates'

export const pattern: Dictionary['pattern'] = {
  title: '日内パターン',
  hour: (hour) => `${String(hour).padStart(2, '0')}時台`,
  overlay: '期間の記録を時刻ごとに重ねたもの',
  legend: (source) =>
    `線 = 中央値、濃い帯 = 25〜75%、薄い帯 = 5〜95%（1時間ごと）。下の段は食事とインスリンの時刻（量は履歴の欄）。背景の緑は猫の目安（${source}）。記録した日が少ない時間の帯は、ぶれを表しきれない`,
  medianTitle: ({ hour, value, unit, days, count }) => `${hour}  中央値 ${value} ${unit}（${days}日・${count}件）`,
  meal: '食事',
  insulin: 'インスリン',
  tableTitle: '時刻ごとの数値',
  tableNote: (unit) => `${unit}・15分ごとの自動記録から（スキャンは含めない）`,
  head: ['時刻', '中央値', '最低', '最高'],
  weeklyTitle: '週ごとの日内パターン',
  weeklyNote: '月曜〜日曜。縦軸は上のグラフと同じ目盛り。期間が長いほど変化が見やすくなります',
  week: (start, end, count) => `${monthDay(start)}〜${monthDay(end)}${count === 0 ? '・記録なし' : `・${count}件`}`,
}

export const tir: Dictionary['tir'] = {
  title: '目標範囲内であった時間',
  note: (unit) =>
    `単位は ${unit}・割合は15分ごとの自動記録の件数から計算し（スキャンは数えない）、範囲ごとに四捨五入（合計が100%にならないことがあります）`,
  percent: (percent) => `${percent}%`,
  count: (count) => `${count}件`,
  target: (text, unit, source) => `目標範囲（猫の血糖変動範囲の目安）: ${text} ${unit}・${source}`,
  weeklyTitle: '週ごとの割合',
  weeklyNote: '月曜〜日曜。期間の端の週は期間に入る日だけ。期間が長いほど変化が見やすくなります',
  week: (start, end) => `${monthDay(start)}〜${monthDay(end)}`,
  noRecords: '記録なし',
  inRange: (percent, total) => `範囲内 ${percent}%（${total}件）`,
  segment: (label, percent, count) => `${label}: ${percent}%（${count}件）`,
}

export const summary: Dictionary['summary'] = {
  weeklyTitle: '週別サマリ',
  weeklyNote: '1日1行。週は月曜から日曜まで',
  head: {
    day: '日付',
    chart: '0時〜24時',
    average: '平均',
    inRange: '範囲内',
    lowest: '最低',
    highest: '最高',
    meals: '食事',
    insulin: 'インスリン',
  },
  weekHeading: (start, end) => `${day(start)}〜${dayWithoutYear(end)}の週`,
  weekTotal: '週のまとめ',
  meals: (count) => `${count}回`,
  times: (times) => times.join('・'),
  sparkline: (text) => `${text} のグラフ`,
  footnote: ({ low, high, unit, lowNote, source, omitted }) =>
    `平均と範囲内（${low}〜${high} ${unit} に入った割合）は15分ごとの自動記録から、最低・最高はスキャンも含むすべての記録から（${lowNote}）。グラフの上の印は食事（黄）とインスリン（緑）の時刻で、量は履歴の欄。背景の緑は猫の目安（${source}）。${omitted > 0 ? `記録のない${omitted}日は省いています。` : ''}`,
  monthlyTitle: '月別サマリ',
  monthNav: '月の移動',
  prevMonth: '‹ 前の月',
  nextMonth: '次の月 ›',
  calendar: '月のカレンダー',
  weekdays: ['月', '火', '水', '木', '金', '土', '日'],
  to: '〜',
  counts: (meals, insulin) => `食事${meals}・インスリン${insulin}`,
  monthTotal: ({ days, average, inRange, lowest, highest, unit }) =>
    `値の記録がある日 ${days}日・平均 ${average}・範囲内 ${inRange}・最低 ${lowest}・最高 ${highest}（${unit}）`,
  monthNote: ({ lowNote, low, high, unit, source }) =>
    `大きい数字が平均（15分ごとの自動記録から）、その下が最低〜最高（スキャンも含むすべての記録から。${lowNote}）、食事とインスリンは回数（インスリンの量は履歴のページ）。範囲内は ${low}〜${high} ${unit} に入った割合（猫の目安。${source}）。`,
}
