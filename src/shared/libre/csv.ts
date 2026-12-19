// CSV の文字列を、行ごとの欄の配列に分ける。依存を増やさないよう自前で書く。
// "…" で囲んだ欄の中のカンマ・改行・""（引用符そのもの）に対応する（RFC 4180）。

type State = { rows: string[][]; row: string[]; field: string; quoted: boolean }

const endField = (s: State) => {
  s.row.push(s.field)
  s.field = ''
}

const endRow = (s: State) => {
  endField(s)
  s.rows.push(s.row)
  s.row = []
}

/** "…" の中の1文字を読み、進んだ文字数を返す（"" は引用符1つとして2文字進む） */
const readQuoted = (s: State, ch: string, next: string): number => {
  if (ch !== '"') {
    s.field += ch
    return 1
  }
  if (next === '"') {
    s.field += '"'
    return 2
  }
  s.quoted = false
  return 1
}

const readPlain = (s: State, ch: string): void => {
  if (ch === '"') s.quoted = true
  else if (ch === ',') endField(s)
  else if (ch === '\n') endRow(s)
  else if (ch !== '\r') s.field += ch
}

/** CSV を行と欄に分ける。最後の改行のあとの空行は数えない */
export const parseCsv = (text: string): string[][] => {
  const s: State = { rows: [], row: [], field: '', quoted: false }
  for (let i = 0; i < text.length;) {
    const ch = text.charAt(i)
    if (s.quoted) {
      i += readQuoted(s, ch, text.charAt(i + 1))
    } else {
      readPlain(s, ch)
      i += 1
    }
  }
  if (s.field !== '' || s.row.length > 0) endRow(s)
  return s.rows
}
