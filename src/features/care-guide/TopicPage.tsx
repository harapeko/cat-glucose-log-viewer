import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { Breadcrumbs } from './components/Breadcrumbs'
import { GeneralNotice } from './components/Notices'
import { listClass, readableClass, stackClass } from './components/styles'
import type { Category, Topic } from './model'
import { articleHref, breadcrumbs } from './navigation'

/** 話題のページ（記事の目次） */
export const TopicPage = ({ category, topic }: { category: Category; topic: Topic }) => {
  const t = useDictionary().careGuide
  return (
    <div class={readableClass}>
      <Breadcrumbs crumbs={breadcrumbs({ kind: 'topic', category, topic }, t.title)} current={topic.title} />
      <PageHeader title={topic.title} subtitle={topic.summary} />
      <div class={stackClass}>
        <Card title={t.topicPages}>
          <ol class={listClass}>
            {topic.articles.map((article) => (
              <li>
                <a href={articleHref(category, topic, article)}>{article.title}</a>
              </li>
            ))}
          </ol>
        </Card>
        <GeneralNotice />
      </div>
    </div>
  )
}
