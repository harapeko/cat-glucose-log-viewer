import { css, cx } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import type { Crumb } from '../navigation'

const navClass = css`
  margin: 4px 0 0;
  font-size: 13px;
`
const listClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 2px 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  & > li + li::before {
    content: '›';
    margin-right: 6px;
    color: var(--muted);
  }
`
const currentClass = css`
  color: var(--muted);
`

type Props = { crumbs: readonly Crumb[]; current: string }

/** パンくずリスト。最後に、いま見ているページの名前をリンクなしで出す */
export const Breadcrumbs = ({ crumbs, current }: Props) => (
  <nav class={cx(navClass, 'no-print')} aria-label={useDictionary().careGuide.breadcrumbs}>
    <ol class={listClass}>
      {crumbs.map((crumb) => (
        <li>
          <a href={crumb.href}>{crumb.label}</a>
        </li>
      ))}
      <li class={currentClass} aria-current="page">
        {current}
      </li>
    </ol>
  </nav>
)
