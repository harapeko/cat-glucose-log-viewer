// 日本語の辞書: CSV を読み込む画面
import type { LibreProblem } from '../../libre/export'
import type { Dictionary } from '../dictionary'
import { day } from './dates'

/** CSV の読めない理由 */
const problem = (p: LibreProblem): string => {
  switch (p.kind) {
    case 'noOwner':
      return '1行目に「生成者」がありません。日本語の LibreView からダウンロードした CSV か確かめてください。'
    case 'missingColumn':
      return `「${p.column}」の列がありません。`
    case 'badTimestamp':
      return `${p.row}行目: 日時「${p.text}」を読めません。`
    case 'badValue':
      return `${p.row}行目: 血糖値「${p.text}」を数として読めません。`
    case 'badAmount':
      return `${p.row}行目: 「${p.column}」の「${p.text}」を数として読めません。`
  }
}

export const importCsv: Dictionary['importCsv'] = {
  title: 'CSV を読み込む',
  lead: 'LibreView からダウンロードした CSV を選んでください。読み込んだ記録は、このブラウザの中で表示するだけで、外部へは送りません。',
  file: 'CSV ファイル',
  noFile: 'CSV ファイルを選んでください。',
  failed: '次の理由で、この CSV を読み込めませんでした。前に読み込んだ記録は、そのまま残っています。',
  problem,
  more: (n) => `ほか ${n} 件`,
  confirmTitle: 'CSV を置き換える前に',
  confirmLead: '今の記録を、選んだ CSV で置き換えますか。',
  differentOwner: (before, after) => `生成者が前と違います（前: ${before}さん／今: ${after}さん）。`,
  older: (before, after) =>
    after === undefined
      ? `選んだ CSV には記録が入っていません（前: ${day(before)}まで）。`
      : `選んだ CSV には、今の記録より前の日までしか入っていません（前: ${day(before)}まで／今: ${day(after)}まで）。`,
  replace: '置き換える',
  cancel: 'やめる',
  clear: '全部消す',
  clearHint: '共用の端末では、見終わったら『全部消す』を押してください。',
  storageNote: '再読み込みしたりタブを閉じたりすると、表示は消えます。続けて見るには、もう一度 CSV を選んでください。',
  download: {
    title: 'CSV のダウンロードのしかた',
    login: { link: 'LibreView', after: ' にログインします。' },
    open: '血糖値の履歴の画面で、右上の「グルコースデータのダウンロード」を押します。',
    save: 'ロボットではないことの確認にチェックを入れて、「ダウンロード」を押します。CSV ファイルが保存されます。',
    asIs: '表計算ソフトなどで保存し直さず、そのまま読み込んでください。',
    figureNote: '図は説明のために描いたもので、実際の画面とは見た目が違います。',
    more: { before: 'ログインするアカウントや、リーダーで測っているときのことは、「', after: '」をご覧ください。' },
    figure: {
      login: 'ログイン',
      download: 'グルコースデータのダウンロード',
      notRobot: 'ロボットではないことの確認',
      save: 'ダウンロード',
    },
  },
  downloadPage: {
    title: 'LibreView から CSV をダウンロードする手順',
    lead: 'FreeStyle リブレの血糖値の記録を、LibreView（リブレView）から CSV ファイルでダウンロードする手順です。ログインするアカウント、リーダーで測っているときの準備、CSV に入っているものも書いています。',
    device:
      'パソコンのブラウザで操作してください。アボットの資料（2020年10月）では、LibreView はスマートフォンに対応していません。',
    before: {
      title: 'ダウンロードの前に',
      items: [
        'リブレのアプリで測っているとき: アプリをはじめて使うときに登録したアカウントで、LibreView にログインします。アプリの記録は、LibreView に自動で送られます。',
        'リーダーで測っているとき: 先に、記録を LibreView に送ります。リーダーをケーブルでパソコンにつなぎ、LibreView の画面左上の「測定器のアップロード」から「押してアップロードを開始」を選びます。はじめてのときは、同じ画面からデバイスドライバーを入れておきます。',
      ],
    },
    contents: {
      title: 'CSV に入っているもの',
      items: [
        '15分ごとの血糖値と、スキャンしたときの血糖値',
        'リブレのアプリで入力した食事・インスリン・メモ',
        '生成者の名前（1行目）。CSV を人に渡すときは、名前が入っていることに気をつけてください。',
      ],
    },
    after: {
      title: 'ダウンロードしたあと',
      text: 'このサイトで CSV を選ぶと、糖尿病の猫の血糖値の記録を、1日ごとのグラフや、週・月の表で見返せます。読み込んだ記録は、ブラウザの中で表示するだけで、外部へは送りません。',
    },
    sources: {
      title: '参考にしたアボットの資料',
      items: [
        {
          label: 'リブレView 患者さん向けご利用資料（PDF、2020年10月）',
          url: 'https://www.freestyle.abbott/content/dam/adc/webu/japan/manuals/materials-libreview.pdf',
        },
        { label: 'FreeStyleリブレLink 使用方法', url: 'https://www.freestyle.abbott/ja-jp/how-to-fsl.html' },
        {
          label: '「FreeStyle リブレLink」の提供を開始（2021年2月）',
          url: 'https://www.abbott.co.jp/media-center/press-releases/02-10-2021.html',
        },
      ],
      checkedOn: '2026-12-23',
      checked: (date) => `資料を確かめた日: ${date}。LibreView の画面は変わることがあります。`,
    },
  },
  examples: {
    title: '食事・インスリンの入力例',
    lead: '食事・インスリン・メモは、リブレのアプリで入力したものが表示されます。このサイトでは入力できません。アプリでは、血糖値の画面の右上にある鉛筆のマークから入力します。',
    head: ['アプリで入力するもの', '入力例', 'このサイトでの表示'],
    rows: [
      ['食事', 'グラムに「30」', '食事30g'],
      ['食事とコメント', 'グラムに「30」、コメントに「ドライ」', '食事30g／ドライ'],
      ['インスリン', '単位に「1」', 'インスリン1単位'],
      ['コメントだけ', '「よく寝ていた」', 'よく寝ていた'],
    ],
    notes: [
      '数字は書き方の例です。フードやインスリンの量の目安ではありません。',
      'フードは、食事として入力してください。コメントだけに「ドライ30g」と書くとメモの扱いになり、「投与と食事の記録」には出ません。',
      'グラムは、本来は炭水化物の量を入れる欄です。このサイトは入れた数をそのまま表示するので、フードの重さを入れても使えます。獣医師に見せるときは、どちらの数かを伝えてください。',
      'インスリンは、超速効型と持効型のどちらの欄に入れても、同じように表示します。',
      '食事と注射は、それぞれの時刻で入力してください。同じ時刻だとどちらが先か分からないので、「同時刻」と表示します。',
    ],
  },
}
