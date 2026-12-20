import { css, cx } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { neighbors } from '../navigation'

const navClass = css`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 24px;
`
const linkClass = css`
  display: block;
  padding: 10px 14px;
  margin: 2px;
  background: var(--surface);
  box-shadow: var(--dot-edge);
  color: var(--ink);
  text-decoration: none;
  overflow-wrap: anywhere;
  &:hover {
    background: var(--notice);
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
