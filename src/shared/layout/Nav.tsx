import { css, cx } from 'hono/css'
import { FaceIcon } from '../cats/Pictures'
import { useDictionary } from '../i18n/useDictionary'
import { activeHref, NAV_GROUPS } from './navItems'

const navClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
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
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 6px;
  border-radius: 999px;
  color: var(--muted);
  text-decoration: none;
  font-size: 14px;
  &:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
  /* スマホでは、ナビの行が増えて本文が下がらないよう、今のページの猫だけを出す */
  @media (max-width: 640px) {
    padding: 5px 10px;
    &:not([aria-current]) svg {
      display: none;
    }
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
          {group.items.map((item, index) => {
            const active = item.href === current
            return (
              <a
                href={item.href}
                class={active ? cx(linkClass, activeClass) : linkClass}
                aria-current={active ? 'page' : undefined}
              >
                <FaceIcon cat={item.cat} scale={1.5} delay={index} />
                {t.items[item.key]}
              </a>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
