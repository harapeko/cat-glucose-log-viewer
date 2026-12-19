import { describe, expect, it } from 'bun:test'
import { commitMessageProblems } from './commit-msg'

describe('commitMessageProblems（1行目の形）', () => {
  it.each([
    'feat(readings): 猫の血糖値の範囲を1か所で持つ',
    'chore: oxfmt で整形する',
    'fix(daily-graph)!: 期間の終わりの日を含める',
    'revert: 前の変更を戻す',
  ])('「%s」は通る', (message) => {
    expect(commitMessageProblems(message)).toEqual([])
  })

  it.each([
    ['種類がない', 'oxfmt で整形する'],
    ['決めていない種類', 'data: 記録を足す'],
    ['範囲に大文字', 'feat(Readings): 範囲を持つ'],
    ['コロンのあとに空白がない', 'feat:範囲を持つ'],
    ['内容がない', 'feat: '],
    ['空のメッセージ', ''],
  ])('%s（「%s」）は止める', (_, message) => {
    expect(commitMessageProblems(message)).toHaveLength(1)
  })

  it('Merge で始まる件名は形式を問わない', () => {
    expect(commitMessageProblems("Merge branch 'main'")).toEqual([])
  })

  it('Merge の件名と本文も公開禁止の記載を確かめる', () => {
    expect(commitMessageProblems("Merge branch 'ADR-9999'\n\nCo-Authored-By: x")).toHaveLength(2)
  })

  it('# で始まるコメント行は1行目として見ない', () => {
    expect(commitMessageProblems('# コメント\nchore: oxfmt で整形する')).toEqual([])
  })
})

describe('commitMessageProblems（本文）', () => {
  it('Co-Authored-By の行があれば止める（大文字小文字を問わない）', () => {
    expect(commitMessageProblems('chore: 整形する\n\nco-authored-by: someone <a@example.com>')).toEqual([
      'Co-Authored-By の行は書かないでください',
    ])
  })

  // 番号は例。実際の記録の番号は書かない
  it.each(['ADR 9999 のとおり', 'adr-9998 による', '（ADR9997）'])('ADR の番号（「%s」）があれば止める', (body) => {
    expect(commitMessageProblems(`chore: 整形する\n\n${body}`)).toEqual([
      '決めたことの記録の番号（ADR）は書かないでください',
    ])
  })

  it('コメント行の中の Co-Authored-By や ADR の番号は見ない', () => {
    expect(commitMessageProblems('chore: 整形する\n# Co-Authored-By: x\n# ADR 9996')).toEqual([])
  })

  it('問題が複数あれば、すべて返す', () => {
    expect(commitMessageProblems('整形する\n\nADR 9995\nCo-Authored-By: x')).toHaveLength(3)
  })
})
