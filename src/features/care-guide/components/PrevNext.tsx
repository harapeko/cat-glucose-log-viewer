import { css, cx } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { neighbors } from '../navigation'

const navClass = css`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 18px;
`
const linkClass = css`
  display: block;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  text-decoration: none;
  overflow-wrap: anywhere;
  &:hover {
    border-color: var(--accent);
  }
`
const nextClass = css`
  grid-column: 2;
  text-align: right;
`
const labelClass = css`
  display: block;
  color: var(--muted);
  font-size: 12px;
`

/** 目次の順で前と次のページへのリンク */
export const PrevNext = ({ href }: { href: string }) => {
  const t = useDictionary().careGuide
  const { prev, next } = neighbors(href)
  return (
    <nav class={cx(navClass, 'no-print')} aria-label={t.prevNext}>
      {prev && (
        <a href={prev.href} rel="prev" class={linkClass}>
          <span class={labelClass}>{t.prev}</span>
          {prev.title}
        </a>
      )}
      {next && (
        <a href={next.href} rel="next" class={cx(linkClass, nextClass)}>
          <span class={labelClass}>{t.next}</span>
          {next.title}
        </a>
      )}
    </nav>
  )
}
