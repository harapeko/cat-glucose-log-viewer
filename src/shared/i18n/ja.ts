import type { MealAmount } from '../readings/types'
import type { Dictionary } from './dictionary'
import { about } from './ja/about'
import { daily, history } from './ja/daily'
import { careGuide } from './ja/careGuide'
import { dashboard } from './ja/dashboard'
import { dates } from './ja/dates'
import { doses } from './ja/doses'
import { importCsv } from './ja/importCsv'
import { pattern, summary, tir } from './ja/review'

/** 食事の量の単位の書き方 */
const MEAL_UNITS: Record<MealAmount['unit'], string> = { g: 'g', servings: '回分' }

/** 日本語の辞書（ページごとの言葉は ja/ に分けた） */
export const ja: Dictionary = {
  lang: 'ja',
  siteName: 'ねこ血糖ログビューア（cat-glucose-log-viewer）',
  pageTitle: (page, site) => `${page} | ${site}`,
  brand: 'ねこ血糖ログビューア',
  ownerRecords: (owner) => `${owner}さんの記録`,
  demo: {
    button: 'DEMO',
    lead: 'CSV がなくても、作り物の記録で画面を試せます。',
    badge: 'DEMO（作り物の記録）',
    notice: 'DEMO を表示しています。記録はすべて作り物で、治療の目安にはなりません。',
    end: 'DEMO を終わる',
  },
  footer:
    '作者が自分の猫の記録を見返すために作ったものを公開しています。医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。治療についての判断は、かかりつけの獣医師にご相談ください。',
  notFound: 'このページはありません。',
  nav: {
    label: 'ページ',
    backToMenu: 'メニューへ戻る',
    groups: { daily: '毎日見る', review: '振り返る', care: 'ケア', records: '記録' },
    items: {
      dashboard: 'ダッシュボード',
      history: '履歴',
      daily: '日内グラフ',
      pattern: '日内パターン',
      weekly: '週別サマリ',
      monthly: '月別サマリ',
      doses: '投与と食事の記録',
      care: 'ケアガイド',
      timeInRange: '目標範囲内の時間',
      importCsv: 'CSV を読み込む',
    },
  },
  noRecords: 'まだ記録がありません',
  unreadableRecords:
    '前に読み込んだ CSV を、今の読み方では読めませんでした。LibreView から CSV をダウンロードし直して、読み込んでください。',
  glucoseUnit: 'mg/dL',
  guidelineSource: '2026年 AAHA ガイドライン（インスリン治療中の猫）',
  lowValueNote: (below, hypo) => `${below}未満は色と印で示す（▽ ${hypo}〜${below - 1}、▼ ${hypo}未満）`,
  firstPage: {
    description:
      'LibreView からダウンロードした CSV を読み込み、糖尿病の猫の血糖値の記録を個人で見返すためのビューアです。ブラウザの中だけで動き、記録の中身を外部へ送ることはありません。',
    pages: '日内グラフ、日内パターン、週別・月別サマリ、投与と食事の記録などを見られます。',
  },
  cannotOpen: 'このブラウザでは開けません。JavaScript を有効にするか、ほかのブラウザでお試しください。',
  range: {
    atLeast: (n) => `${n}以上`,
    between: (low, high) => `${low}–${high}`,
    below: (n) => `${n}未満`,
  },
  note: {
    insulin: (units) => `インスリン${units.map((n) => `${n}単位`).join('・')}`,
    meal: (amounts) => `食事${amounts.map(({ unit, value }) => `${value}${MEAL_UNITS[unit]}`).join('・')}`,
    join: (parts) => parts.join('／'),
  },
  dates,
  show: '表示',
  noValue: '—',
  availability: (days, daysWithData, count) => `${days}日間のうち記録がある日: ${daysWithData}日（${count}件）`,
  period: {
    tabs: '期間',
    days: (n) => `${n}日間`,
    since: 'いつから',
    label: (text, days) => `${text}（${days}日間）`,
  },
  importCsv,
  history,
  pattern,
  tir,
  summary,
  daily,
  doses,
  careGuide,
  dashboard,
  about,
}
