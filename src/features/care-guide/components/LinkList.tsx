import { css } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { Card } from '../../../shared/ui/Card'
import { requireLink } from '../navigation'
import { listClass } from './styles'

type Link = { href: string; title: string; context?: string }

const contextClass = css`
  margin-left: 6px;
  color: var(--muted);
  font-size: 12px;
`

const Links = ({ title, links }: { title: string; links: readonly Link[] }) => (
  <Card title={title}>
    <ul class={listClass}>
      {links.map((link) => (
        <li>
          <a href={link.href}>{link.title}</a>
          {link.context && <span class={contextClass}>{link.context}</span>}
        </li>
      ))}
    </ul>
  </Card>
)

/** このサイトの別の画面（投与と食事の記録など）へのリンク */
export const AppLinks = ({ links }: { links?: readonly { href: string; label: string }[] | undefined }) => {
  const t = useDictionary().careGuide
  return links ? <Links title={t.appLinks} links={links.map((l) => ({ href: l.href, title: l.label }))} /> : null
}

/** 関連ページ（slug からリンクを作る。存在しない slug は requireLink が止める） */
export const RelatedLinks = ({ slugs }: { slugs: readonly string[] }) => (
  <Links title={useDictionary().careGuide.related} links={slugs.map(requireLink)} />
)
