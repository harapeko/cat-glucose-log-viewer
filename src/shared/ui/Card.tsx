import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { PawMark } from '../cats/Pictures'

const cardClass = css`
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 16px 18px;
  min-width: 0;
  break-inside: avoid;
  @media print {
    padding: 8px 12px;
  }
`
// 長い表や週ごとのグラフは、カード全体を次の紙に送らず中で改ページする。
const splitClass = css`
  @media print {
    break-inside: auto;
  }
`
const headClass = css`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  @media print {
    margin-bottom: 4px;
  }
`
const titleRowClass = css`
  display: flex;
  align-items: center;
  gap: 7px;
`
const titleClass = css`
  margin: 0;
  font-size: 15px;
  font-weight: 700;
`
const noteClass = css`
  color: var(--muted);
  font-size: 13px;
`

type Props = { title?: string; note?: Child; allowPageBreak?: boolean; children: Child }

export const Card = ({ title, note, allowPageBreak, children }: Props) => (
  <section class={allowPageBreak ? cx(cardClass, splitClass) : cardClass}>
    {(title || note) && (
      <div class={headClass}>
        {title && (
          <div class={titleRowClass}>
            <PawMark />
            <h2 class={titleClass}>{title}</h2>
          </div>
        )}
        {note && <span class={noteClass}>{note}</span>}
      </div>
    )}
    {children}
  </section>
)
