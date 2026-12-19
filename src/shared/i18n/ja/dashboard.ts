// 日本語の辞書: ダッシュボード
import type { Dictionary } from '../dictionary'

export const dashboard: Dictionary['dashboard'] = {
  title: 'ダッシュボード',
  summary: '期間のまとめ',
  stats: { average: '平均', inRange: '目標範囲内', highest: '最高', lowest: '最低', count: '記録', countUnit: '件' },
  weekly: '週（月〜日）ごと',
  slotTitle: '平均グルコース値',
  slotNote: '3時間ごと',
  slotChart: '時間帯ごとの平均グルコース値',
  slotBar: ({ startHour, hours, average, unit, count }) =>
    `${startHour}時台から${hours}時間: 平均 ${average} ${unit}（${count}件）`,
  lowTitle: '低かった日',
  lowNote: (below) => `最低値が ${below} 未満の日`,
  lowHead: { day: '日付', lowest: '最低', time: '時刻' },
  scan: '（スキャン）',
  noLow: (below) => `この期間に ${below} 未満になった日はありません`,
  lowFootnote: (below, source) =>
    `最低値はスキャンも含むすべての記録から選びます。${below} は猫の血糖変動範囲の目安の下限（${source}）`,
  careLink: (title) => `ケアガイド「${title}」`,
  detailTitle: 'くわしく見る',
  detailNote: '同じ期間で開きます',
  details: {
    pattern: '時刻ごとに重ねた中央値と帯、時刻ごとの数値',
    weekly: '1日1行の平均・範囲内・最低・最高と、週のまとめ',
    doses: '朝・夜の注射と注射前の食事、打つ前の値、次の注射までの最低値',
    dailyPeriod: '1日ずつの日内グラフと、1時間ごとの最高と最低',
    history: '15分ごとの自動記録と、メモ・食事・インスリン',
    monthly: '1か月のカレンダーに日ごとの値',
  },
  detailLabels: { dailyPeriod: '日内グラフの期間' },
}
