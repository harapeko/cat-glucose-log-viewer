// コミットメッセージの決まりを確かめる。.githooks/commit-msg から、メッセージのファイルを引数にして呼ぶ。
import { readFileSync } from 'node:fs'

export const COMMIT_TYPES = ['feat', 'fix', 'refactor', 'test', 'docs', 'chore', 'style', 'perf', 'revert'] as const

const SUBJECT = new RegExp(`^(${COMMIT_TYPES.join('|')})(\\([a-z0-9-]+\\))?!?: .+`)
const CO_AUTHORED_BY = /^co-authored-by:/i
// 決めたことの記録は公開しないので、その番号もメッセージに書かない
const RECORD_NUMBER = /\bADR[\s-]*\d+/i

/** git が取り除くコメント行（# で始まる行）を除いた、メッセージの行 */
const messageLines = (message: string): string[] => message.split('\n').filter((line) => !line.startsWith('#'))

/** メッセージの問題を返す。問題がなければ空の配列 */
export const commitMessageProblems = (message: string): string[] => {
  const lines = messageLines(message)
  const subject = lines[0] ?? ''
  const problems: string[] = []
  if (!subject.startsWith('Merge ') && !SUBJECT.test(subject)) {
    problems.push(
      `1行目は「種類(範囲): 内容」の形にしてください（種類: ${COMMIT_TYPES.join(' / ')}）。今回: ${subject}`,
    )
  }
  if (lines.some((line) => CO_AUTHORED_BY.test(line))) problems.push('Co-Authored-By の行は書かないでください')
  if (lines.some((line) => RECORD_NUMBER.test(line))) problems.push('決めたことの記録の番号（ADR）は書かないでください')
  return problems
}

if (import.meta.main) {
  const file = process.argv[2]
  if (!file) {
    console.error('コミットメッセージのファイルを引数で渡してください')
    process.exit(1)
  }
  const problems = commitMessageProblems(readFileSync(file, 'utf8'))
  for (const problem of problems) console.error(problem)
  process.exit(problems.length === 0 ? 0 : 1)
}
