import { css } from 'hono/css'
import { CHECKED_ON } from '../../../content/care-guide/sources'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { type Citation, sourcesOf } from '../citations'
import { mutedClass } from './styles'

const listClass = css`
  margin: 0 0 12px;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
  & > li + li {
    margin-top: 4px;
  }
  & > li:target {
    background: var(--accent-soft);
  }
`
const numberClass = css`
  margin-right: 4px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
`
const metaClass = css`
  margin: 0 0 10px;
  font-size: 13px;
  overflow-wrap: anywhere;
  & dt {
    font-weight: 700;
  }
  & dd {
    margin: 0;
    color: var(--muted);
  }
  & > div + div {
    margin-top: 8px;
  }
`

/** 外のサイトへのリンク（別のタブで開く。記録の中身は送らない） */
export const ExternalLink = ({ href, label }: { href: string; label: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {label}
  </a>
)

/** 資料と照らし合わせた日 */
export const CheckedOn = () => {
  const dictionary = useDictionary()
  return <p class={mutedClass}>{dictionary.careGuide.checkedOn(dictionary.dates.date(CHECKED_ON))}</p>
}

/** 番号つきの出典と、資料ごとの発行時期・更新日・訂正情報、照らし合わせた日 */
export const CitationList = ({ citations }: { citations: readonly Citation[] }) => {
  const t = useDictionary().careGuide
  return (
    <>
      <ol class={listClass}>
        {citations.map((c) => (
          <li id={`cite-${c.number}`}>
            <span class={numberClass}>[{c.number}]</span>
            {c.source.short}：<ExternalLink href={c.part.url} label={c.part.label} />
          </li>
        ))}
      </ol>
      <dl class={metaClass}>
        {sourcesOf(citations).map((source) => (
          <div>
            <dt>{source.title}</dt>
            <dd>{source.citation}</dd>
            <dd>{t.published(source.published, source.updated)}</dd>
            <dd>{t.corrigendum(source.corrigendum)}</dd>
          </div>
        ))}
      </dl>
      <CheckedOn />
    </>
  )
}
