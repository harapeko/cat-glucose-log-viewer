import { css, cx } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'
import { activeHref, NAV_GROUPS } from './navItems'

const navClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
`
const groupClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
`
const groupLabelClass = css`
  margin-right: 4px;
  color: var(--muted);
  font-size: 11px;
  letter-spacing: 0.04em;
`
const linkClass = css`
  padding: 5px 10px;
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  font-size: 14px;
  &:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
`
const activeClass = css`
  background: var(--accent);
  color: #fff;
  &:hover {
    background: var(--accent);
    color: #fff;
  }
`

/** ページの切り替え。グループに分ける */
export const Nav = ({ currentPath }: { currentPath: string }) => {
  const t = useDictionary().nav
  const current = activeHref(currentPath)
  return (
    <nav class={navClass} aria-label={t.label}>
      {NAV_GROUPS.map((group) => (
        <div class={groupClass} role="group" aria-label={t.groups[group.key]}>
          <span class={groupLabelClass} aria-hidden="true">
            {t.groups[group.key]}
          </span>
          {group.items.map((item) => {
            const active = item.href === current
            return (
              <a
                href={item.href}
                class={active ? cx(linkClass, activeClass) : linkClass}
                aria-current={active ? 'page' : undefined}
              >
                {t.items[item.key]}
              </a>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
