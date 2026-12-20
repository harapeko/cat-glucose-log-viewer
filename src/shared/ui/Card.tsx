import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'

const cardClass = css`
  min-width: 0;
  break-inside: avoid;
`
// 長い表や週ごとのグラフは、まとまり全体を次の紙に送らず中で改ページする。
const splitClass = css`
  @media print {
    break-inside: auto;
  }
`
const headClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 12px;
  margin-bottom: 12px;
  @media print {
    margin-bottom: 4px;
  }
`
/** 題の下に、草のふちと同じ形の線を引く */
const titledClass = css`
  padding-bottom: 12px;
  background:
    linear-gradient(var(--grass) 0 0) 0 100% / 100% 4px no-repeat,
    repeating-linear-gradient(90deg, var(--grass) 0 4px, transparent 4px 12px) 0 calc(100% - 4px) / 100% 4px no-repeat;
  @media print {
    padding-bottom: 2px;
    border-bottom: 1px solid var(--line);
    background: none;
  }
`
const titleClass = css`
  margin: 0;
  font-family: var(--title-font);
  font-size: 18px;
  font-weight: 700;
  line-height: 1.4;
  @media print {
    font-size: 14px;
  }
`
const noteClass = css`
  color: var(--muted);
  font-size: 13px;
`

type Props = {
  title?: string
  /** 題の id（ほかのページからここへ移るリンクの行き先） */
  titleId?: string
  note?: Child
  allowPageBreak?: boolean
  children: Child
}

/** ページの中のひとまとまり。枠で囲まず、題と余白で分ける */
export const Card = ({ title, titleId, note, allowPageBreak, children }: Props) => (
  <section class={allowPageBreak ? cx(cardClass, splitClass) : cardClass}>
    {(title || note) && (
      <div class={title ? cx(headClass, titledClass) : headClass}>
        {title && (
          <h2 id={titleId} class={titleClass}>
            {title}
          </h2>
        )}
        {note && <span class={noteClass}>{note}</span>}
      </div>
    )}
    {children}
  </section>
)
