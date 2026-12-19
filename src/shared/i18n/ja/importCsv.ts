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
  submit: '読み込む',
  link: 'CSV を読み込む',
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
    note: '表計算ソフトなどで保存し直さず、そのまま読み込んでください。図は説明のために描いたもので、実際の画面とは見た目が違います。',
    figure: {
      login: 'ログイン',
      download: 'グルコースデータのダウンロード',
      notRobot: 'ロボットではないことの確認',
      save: 'ダウンロード',
    },
  },
}
