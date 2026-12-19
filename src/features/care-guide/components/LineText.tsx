import { css } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { type Citation, numbersFor, refsOf } from '../citations'
import type { Line, Ref } from '../model'
import { listClass } from './styles'

const supClass = css`
  margin-left: 2px;
  font-size: 11px;
  white-space: nowrap;
  & > a {
    text-decoration: none;
  }
`

type MarksProps = { refs: readonly Ref[]; citations: readonly Citation[] }

/** 文のあとに付ける出典の番号（[1][2]）。下の「出典」の該当行へのリンクになる */
export const CiteMarks = ({ refs, citations }: MarksProps) => {
  const t = useDictionary().careGuide
  const numbers = numbersFor(refs, citations)
  if (numbers.length === 0) return null
  return (
    <sup class={supClass}>
      {numbers.map((n) => (
        <a href={`#cite-${n}`} aria-label={t.citation(n)}>
          [{n}]
        </a>
      ))}
    </sup>
  )
}

type LineProps = { line: Line; citations: readonly Citation[] }

/** 1文と、その出典の番号 */
export const LineText = ({ line, citations }: LineProps) => (
  <>
    {typeof line === 'string' ? line : line.text}
    <CiteMarks refs={refsOf(line)} citations={citations} />
  </>
)

/** 文の箇条書き */
export const LineList = ({ lines, citations }: { lines: readonly Line[]; citations: readonly Citation[] }) => (
  <ul class={listClass}>
    {lines.map((line) => (
      <li>
        <LineText line={line} citations={citations} />
      </li>
    ))}
  </ul>
)
