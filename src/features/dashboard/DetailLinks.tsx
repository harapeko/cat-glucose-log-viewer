import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'

const listClass = css`
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  & a {
    font-weight: 700;
  }
  & span {
    display: block;
    color: var(--muted);
    font-size: 13px;
  }
`

/** くわしく見るページへの入口の1つ */
export type DetailLink = { href: string; label: string; description: string }

/** くわしく見るページへの入口。リンクは今の期間を引き継ぐ */
export const DetailLinks = ({ links }: { links: readonly DetailLink[] }) => {
  const t = useDictionary().dashboard
  return (
    <Card title={t.detailTitle} note={t.detailNote}>
      <ul class={listClass}>
        {links.map((link) => (
          <li>
            <a href={link.href}>{link.label}</a>
            <span>{link.description}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
