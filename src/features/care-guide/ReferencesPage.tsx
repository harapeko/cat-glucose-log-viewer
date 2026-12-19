import { css } from 'hono/css'
import { GLOSSARY } from '../../content/care-guide/glossary'
import { SOURCES } from '../../content/care-guide/sources'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { ExternalLink } from '../../shared/ui/ExternalLink'
import { numberCitations, refsOf } from './citations'
import { Breadcrumbs } from './components/Breadcrumbs'
import { CheckedOn, CitationList } from './components/CitationList'
import { LineText } from './components/LineText'
import { PrevNext } from './components/PrevNext'
import { listClass, mutedClass, paragraphClass, readableClass, stackClass } from './components/styles'
import type { Category, Source, Topic } from './model'
import { breadcrumbs, topicHref } from './navigation'

const metaClass = css`
  margin: 8px 0;
  font-size: 14px;
  overflow-wrap: anywhere;
  & > div {
    display: grid;
    grid-template-columns: minmax(0, 10em) minmax(0, 1fr);
    gap: 8px;
    padding: 3px 0;
  }
  & dt {
    color: var(--muted);
  }
  & dd {
    margin: 0;
  }
  @media screen and (max-width: 560px) {
    & > div {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
    }
  }
`
const glossaryClass = css`
  margin: 0 0 12px;
  & dt {
    margin-top: 10px;
    font-weight: 700;
  }
  & dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
`

const Row = ({ label, children }: { label: string; children: unknown }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
)

/** 資料1つ: 書誌・発行・更新日・訂正情報・原文・使用条件（あれば）・断り書き・読んだ章 */
const SourceCard = ({ source }: { source: Source }) => {
  const labels = useDictionary().careGuide.sourceLabels
  return (
    <Card title={source.short}>
      <p class={paragraphClass}>{source.title}</p>
      <dl class={metaClass}>
        <Row label={labels.citation}>{source.citation}</Row>
        <Row label={labels.published}>{source.published}</Row>
        <Row label={labels.updated}>{source.updated}</Row>
        <Row label={labels.corrigendum}>{source.corrigendum}</Row>
        <Row label={labels.original}>
          <ExternalLink href={source.url} label={source.url} />
        </Row>
        {source.license && (
          <>
            <Row label={labels.license}>
              <ExternalLink href={source.license.url} label={source.license.name} />
            </Row>
            <Row label={labels.changes}>{source.license.changes}</Row>
          </>
        )}
      </dl>
      {source.note && <p class={mutedClass}>{source.note}</p>}
      <ul class={listClass}>
        {Object.values(source.parts).map((part) => (
          <li>
            <ExternalLink href={part.url} label={part.label} />
          </li>
        ))}
      </ul>
    </Card>
  )
}

type Props = { category: Category; topic: Topic }

/** 参考資料（発行時期・訂正情報・使用条件、照らし合わせた日）と用語集 */
export const ReferencesPage = ({ category, topic }: Props) => {
  const t = useDictionary().careGuide
  const citations = numberCitations(GLOSSARY.flatMap((entry) => refsOf(entry.description)))
  const sources: Source[] = Object.values(SOURCES)
  return (
    <div class={readableClass}>
      <Breadcrumbs crumbs={breadcrumbs({ kind: 'topic', category, topic }, t.title)} current={topic.title} />
      <PageHeader title={topic.title} subtitle={topic.summary} />
      <div class={stackClass}>
        <p class={mutedClass}>{t.referencesIntro}</p>
        <CheckedOn />
        {sources.map((source) => (
          <SourceCard source={source} />
        ))}
        <Card title={t.glossary}>
          <dl class={glossaryClass}>
            {GLOSSARY.map((entry) => (
              <>
                <dt>{entry.term}</dt>
                <dd>
                  <LineText line={entry.description} citations={citations} />
                </dd>
              </>
            ))}
          </dl>
          <CitationList citations={citations} />
        </Card>
      </div>
      <PrevNext href={topicHref(category, topic)} />
    </div>
  )
}
