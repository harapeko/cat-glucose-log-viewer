import { css, cx } from 'hono/css'
import { FaceIcon } from '../cats/Pictures'
import { useDictionary } from '../i18n/useDictionary'
import { activeHref, NAV_GROUPS } from './navItems'

const navClass = css`
  --nav-line: 1.6;
  display: grid;
  gap: 4px;
`
/** 記録を見るページと分ける、ケアと読み込みの行 */
const othersClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  margin-top: 2px;
  padding-top: 6px;
  border-top: 1px solid var(--line);
`
const groupClass = css`
  display: flex;
  align-items: flex-start;
  gap: 6px;
`
/** 行の頭の名前。幅をそろえ、どの行も項目が同じ位置から始まるようにする（4文字分） */
const groupLabelClass = css`
  flex: none;
  /* 項目が2行になっても、1行目の項目と高さをそろえる */
  padding: 5px 0;
  color: var(--muted);
  font-size: 11px;
  line-height: calc(14px * var(--nav-line));
  letter-spacing: 0.04em;
`
const rowLabelClass = css`
  width: 46px;
`
const itemsClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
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
  line-height: var(--nav-line);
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
  /* 狭いスマホでは、どのページでも行の数が変わらない幅に詰める */
  @media (max-width: 380px) {
    padding: 5px 6px;
    & svg {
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

type Group = (typeof NAV_GROUPS)[number]

/** グループの名前と項目。startsRow は、行の頭に置くグループ */
const NavGroup = ({ group, startsRow, current }: { group: Group; startsRow: boolean; current: string | null }) => {
  const t = useDictionary().nav
  return (
    <div class={groupClass} role="group" aria-label={t.groups[group.key]}>
      <span class={startsRow ? cx(groupLabelClass, rowLabelClass) : groupLabelClass} aria-hidden="true">
        {t.groups[group.key]}
      </span>
      <div class={itemsClass}>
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
    </div>
  )
}

/** ページの切り替え。記録を見るグループは1行ずつ、ケアと読み込みはその下の行に並べる */
export const Nav = ({ currentPath }: { currentPath: string }) => {
  const current = activeHref(currentPath)
  const others = NAV_GROUPS.filter((group) => !group.viewsRecords)
  return (
    <nav class={navClass} aria-label={useDictionary().nav.label}>
      {NAV_GROUPS.filter((group) => group.viewsRecords).map((group) => (
        <NavGroup group={group} startsRow current={current} />
      ))}
      <div class={othersClass}>
        {others.map((group, index) => (
          <NavGroup group={group} startsRow={index === 0} current={current} />
        ))}
      </div>
    </nav>
  )
}
