import { describe, expect, it } from 'bun:test'
import { parseCsv } from './csv'

describe('parseCsv', () => {
  it('行と欄に分ける（CRLF でも LF でもよい）', () => {
    expect(parseCsv('a,b\r\nc,d\n')).toStrictEqual([
      ['a', 'b'],
      ['c', 'd'],
    ])
  })

  it('空の欄も数える', () => {
    expect(parseCsv('a,,c,\n')).toStrictEqual([['a', '', 'c', '']])
  })

  it('最後に改行がなくても最後の行を読む', () => {
    expect(parseCsv('a,b')).toStrictEqual([['a', 'b']])
  })

  it('最後に改行がなく、最後の欄が空でも、最後の行を読む', () => {
    expect(parseCsv('a,b\nc,')).toStrictEqual([
      ['a', 'b'],
      ['c', ''],
    ])
  })

  it('空の文字列は0行', () => {
    expect(parseCsv('')).toStrictEqual([])
  })

  it('"…" の中のカンマ・改行・"" はそのまま欄の中身にする', () => {
    expect(parseCsv('x,"朝, 夜",y\r\n"1行目\n2行目","引用""符"""\n')).toStrictEqual([
      ['x', '朝, 夜', 'y'],
      ['1行目\n2行目', '引用"符"'],
    ])
  })
})
