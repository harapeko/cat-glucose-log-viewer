// 辞書の形: ダッシュボード（リブレ期間のふりかえり）

export type DashboardWords = {
  title: string
  summary: string
  /** 期間のまとめの数値の名前と、件数の単位 */
  stats: { average: string; inRange: string; highest: string; lowest: string; count: string; countUnit: string }
  /** 週ごとの割合の小見出し */
  weekly: string
  /** 3時間ごとの平均 */
  slotTitle: string
  slotNote: string
  slotChart: string
  slotBar: (slot: { startHour: number; hours: number; average: number; unit: string; count: number }) => string
  /** 低かった日。below は目安の下限 */
  lowTitle: string
  lowNote: (below: number) => string
  lowHead: { day: string; lowest: string; time: string }
  scan: string
  noLow: (below: number) => string
  lowFootnote: (below: number, source: string) => string
  /** 低かった日からケアガイドの低血糖のページへのリンク（title はその記事の名前） */
  careLink: (title: string) => string
  /** くわしく見るページへの入口 */
  detailTitle: string
  detailNote: string
  details: {
    pattern: string
    weekly: string
    doses: string
    dailyPeriod: string
    history: string
    monthly: string
  }
  detailLabels: { dailyPeriod: string }
}
