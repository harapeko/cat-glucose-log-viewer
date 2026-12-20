import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { articleRefs, type Citation, numberCitations } from './citations'
import { Breadcrumbs } from './components/Breadcrumbs'
import { CitationList } from './components/CitationList'
import { GuideTable } from './components/GuideTable'
import { LineList, LineText } from './components/LineText'
import { AppLinks, RelatedLinks } from './components/LinkList'
import { EmergencyNotice, GeneralNotice, SignsNotice } from './components/Notices'
import { OptionalList } from './components/OptionalList'
import { PrevNext } from './components/PrevNext'
import { paragraphClass, readableClass, stackClass } from './components/styles'
import type { Article, Category, Topic } from './model'
import { articleHref, breadcrumbs } from './navigation'

type Props = { category: Category; topic: Topic; article: Article }

const Conclusion = ({ article, citations }: { article: Article; citations: readonly Citation[] }) => (
  <Card title={useDictionary().careGuide.conclusion}>
    <p class={paragraphClass}>
      <LineText line={article.conclusion} citations={citations} />
    </p>
    {article.table && <GuideTable table={article.table} citations={citations} />}
  </Card>
)

const Care = ({ lines, citations }: { lines?: Article['care'] | undefined; citations: readonly Citation[] }) =>
  lines ? (
    <Card title={useDictionary().careGuide.care}>
      <LineList lines={lines} citations={citations} />
    </Card>
  ) : null

/**
 * 記事のページ。構成は「結論 → 知っておくこと → 注意すること → 獣医師に確認すること → 未確認 → 出典 → 関連ページ」。
 * 文ごとに出典の番号を付ける
 */
export const ArticlePage = ({ category, topic, article }: Props) => {
  const t = useDictionary().careGuide
  const citations = numberCitations(articleRefs(article))
  return (
    <div class={readableClass}>
      <Breadcrumbs
        crumbs={breadcrumbs({ kind: 'article', category, topic, article }, t.title)}
        current={article.title}
      />
      <PageHeader title={article.title} subtitle={`${category.title} › ${topic.title}`} />
      {article.emergency && <EmergencyNotice />}
      {article.signs && <SignsNotice line={article.signs} citations={citations} />}
      <div class={stackClass}>
        <Conclusion article={article} citations={citations} />
        <Card title={t.know}>
          <LineList lines={article.know} citations={citations} />
        </Card>
        <Care lines={article.care} citations={citations} />
        <OptionalList title={t.askVet} items={article.askVet} />
        <OptionalList title={t.unverified} items={article.unverified} />
        <AppLinks links={article.links} />
        <Card title={t.sources}>
          <CitationList citations={citations} />
        </Card>
        <RelatedLinks slugs={article.related} />
        <GeneralNotice />
      </div>
      <PrevNext href={articleHref(category, topic, article)} />
    </div>
  )
}
