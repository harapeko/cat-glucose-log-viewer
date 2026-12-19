import { useDictionary } from '../../shared/i18n/useDictionary'
import { PageHeader } from '../../shared/ui/PageHeader'
import { Breadcrumbs } from './components/Breadcrumbs'
import { GeneralNotice } from './components/Notices'
import { readableClass, stackClass } from './components/styles'
import { TopicCard } from './components/TopicCard'
import type { Category } from './model'
import { breadcrumbs } from './navigation'

/** カテゴリのページ。話題ごとに、説明と記事へのリンクを並べる */
export const CategoryPage = ({ category }: { category: Category }) => (
  <div class={readableClass}>
    <Breadcrumbs
      crumbs={breadcrumbs({ kind: 'category', category }, useDictionary().careGuide.title)}
      current={category.title}
    />
    <PageHeader title={category.title} subtitle={category.summary} />
    <div class={stackClass}>
      {category.topics.map((topic) => (
        <TopicCard category={category} topic={topic} />
      ))}
      <GeneralNotice />
    </div>
  </div>
)
