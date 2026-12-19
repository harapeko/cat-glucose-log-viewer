// 日本語の辞書: このサイトについて。文言は使う人が決めたもの（変える前に使う人に確かめる）
import type { Dictionary } from '../dictionary'

export const about: Dictionary['about'] = {
  title: 'このサイトについて',
  sections: [
    {
      title: 'ねこ血糖ログビューアについて',
      body: () =>
        'このサイトは、LibreView からダウンロードした CSV を読み込み、自分の猫の血糖値の記録を個人で見返すためのものです。インスリン治療をしている自分の猫のために作者が作ったものを、同じように記録を見返したい方の役に立つかもしれないと思い、公開しています。',
    },
    {
      title: '医療機器ではありません',
      body: () =>
        'このサイトは医療機器ではなく、病気の診断・治療・予防を目的としたものではありません。インスリンの量や治療の進め方など、治療についての判断は、必ずかかりつけの獣医師にご相談ください。',
    },
    {
      title: '表示について',
      body: () =>
        'グラフ・数値・色分けは、FreeStyle リブレの記録を見やすく並べたものです。色分けの区切りは、猫の血糖値の目安（AAHA 2026）によります。計算や表示に誤りがある可能性があります。',
    },
    {
      title: 'ケアガイドについて',
      body: (checkedOn) =>
        `ケアガイドは、作者が自分の猫のために調べた内容を、出典とともにまとめたものです。${checkedOn}の時点の資料（AAHA 2026・iCatCare 2025）に基づいています。その後の改訂は反映していないことがあります。内容は、出典をご自身でお確かめください。`,
    },
    {
      title: '記録の扱い',
      body: () => '読み込んだ記録（CSV）は、お使いのブラウザの中だけで扱い、記録の中身を外部へ送ることはありません。',
    },
    {
      title: '商標',
      body: () => 'FreeStyle リブレ・LibreView は Abbott の商標です。このサイトは Abbott とは関係ありません。',
    },
  ],
  link: 'このサイトについて',
  english: {
    before: 'This site currently reads Japanese LibreView CSV exports only. For other countries, see ',
    link: 'this issue on GitHub',
    after: '.',
  },
}
