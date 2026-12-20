// 日本語の辞書: ケアガイドの画面の言葉
import type { Dictionary } from '../dictionary'

export const careGuide: Dictionary['careGuide'] = {
  title: 'ケアガイド',
  subtitle: '猫の糖尿病の毎日のお世話・通院・病気の基礎',
  pageTitle: (page) => `${page} | ケアガイド`,
  searchTitle: (page) => `${page} | 猫の糖尿病のケアガイド`,
  emergencyTitle: '緊急時の対応',
  emergencyLead: '様子がおかしいときは、迷わず動物病院に連絡してください。',
  topicPages: 'このテーマのページ',
  conclusion: '結論',
  know: '飼い主が知っておくこと',
  care: 'お世話で注意すること',
  askVet: '獣医師に確認すること',
  unverified: '未確認（資料で確かめられず、書いていないこと）',
  appLinks: 'このサイトで見る',
  related: '関連ページ',
  sources: '出典',
  citation: (n) => `出典${n}`,
  published: (published, updated) => `発行: ${published} ／ ページの更新日: ${updated}`,
  corrigendum: (text) => `訂正情報: ${text}`,
  checkedOn: (date) => `このガイドの内容を資料と照らし合わせた日: ${date}`,
  referencesIntro:
    '「発行」「ページの更新日」は資料そのものの日付です。このガイドは改訂を追い続けていないことがあります。内容は、出典をご自身でお確かめください。',
  sourceLabels: {
    citation: '著者・掲載誌',
    published: '発行',
    updated: 'ページの更新日',
    corrigendum: '訂正情報',
    original: '原文',
    license: '使用条件',
    changes: '変えたこと',
  },
  glossary: '用語集',
  breadcrumbs: 'パンくずリスト',
  prevNext: '前後のページ',
  prev: '前のページ',
  next: '次のページ',
  generalNotice:
    'このガイドは、資料に書かれた一般的な内容を飼い主向けにまとめたものです。それぞれの猫の治療（インスリンの量・回数・打つかどうか）は、主治医の指示に従ってください。',
  emergencyNotice: '様子がおかしいときは、このページを読み終えるのを待たずに、動物病院に連絡してください。',
}
