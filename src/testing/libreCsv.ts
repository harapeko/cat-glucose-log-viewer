// テストで使う、作り物の日本語の LibreView の CSV を作る。名前も記録もすべて作り物（実際の記録をリポジトリに入れない）

/** 日本語の LibreView の書き出しの見出し（21列） */
export const HEADER = [
  '測定器',
  'シリアル番号',
  'タイムスタンプ測定器',
  '記録タイプ',
  '過去のグルコース値 mg/dL',
  '血糖値をスキャンする mg/dL',
  '超速効型インスリン（数値入力なし）',
  '超速効型インスリン値（単位）',
  '食事（数値入力なし）',
  '炭水化物（グラム）',
  '炭水化物（回分）',
  '持効型インスリン（数値入力なし）',
  '持効型インスリン値（単位）',
  'メモ',
  'ストリップグルコース mg/dL',
  'ケトン mmol/L',
  '食事時インスリン（単位）',
  '補正インスリン（単位）',
  '使用者による変更インスリン（単位）',
  'ケトン体値履歴 mmol/L',
  'ケトン体値をスキャン mmol/L',
]
/** 1行目の生成者 */
export const OWNER = 'テスト ユーザー'
/** 1行目（書き出しの情報） */
export const LINE1 = `新しい血糖値データ,生成日,2026-04-10 01:23 UTC,生成者,${OWNER}`

export type Cells = Partial<Record<string, string>>

/** 見出しの名前ごとに欄を書いた1行。書かない欄は空 */
export const row = (cells: Cells, header = HEADER) => header.map((name) => cells[name] ?? '').join(',')
/** 記録タイプと日時を書いた行（端末は1つ） */
export const record = (type: string, timestamp: string, cells: Cells = {}): Cells => ({
  測定器: 'テスト端末',
  シリアル番号: 'A',
  タイムスタンプ測定器: timestamp,
  記録タイプ: type,
  ...cells,
})
export const auto = (timestamp: string, value: string) => record('0', timestamp, { '過去のグルコース値 mg/dL': value })
export const scan = (timestamp: string, value: string) =>
  record('1', timestamp, { '血糖値をスキャンする mg/dL': value })
export const memo = (timestamp: string, text: string, cells: Cells = {}) =>
  record('6', timestamp, { メモ: text, ...cells })

/** 1行目・見出し・記録の行をつないだ CSV */
export const csv = (...records: Cells[]) => [LINE1, HEADER.join(','), ...records.map((r) => row(r))].join('\n') + '\n'
