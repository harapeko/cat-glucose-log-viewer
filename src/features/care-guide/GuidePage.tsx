import type { Dictionary } from '../../shared/i18n/dictionary'
import { ArticlePage } from './ArticlePage'
import { CategoryPage } from './CategoryPage'
import { GuideTopPage } from './GuideTopPage'
import type { GuideNode } from './navigation'
import { ReferencesPage } from './ReferencesPage'
import { TopicPage } from './TopicPage'

/** URL から見つかったページの種類に合わせて、画面を選ぶ */
export const GuidePage = ({ node }: { node: GuideNode }) => {
  switch (node.kind) {
    case 'top':
      return <GuideTopPage />
    case 'category':
      return <CategoryPage category={node.category} />
    case 'topic':
      return node.topic.special === 'references' ? <ReferencesPage {...node} /> : <TopicPage {...node} />
    case 'article':
      return <ArticlePage {...node} />
  }
}

/** ページの題名（ブラウザのタブに出る） */
export const titleOf = (node: GuideNode, dictionary: Dictionary): string => {
  const t = dictionary.careGuide
  switch (node.kind) {
    case 'top':
      return t.title
    case 'category':
      return t.pageTitle(node.category.title)
    case 'topic':
      return t.pageTitle(node.topic.title)
    case 'article':
      return t.pageTitle(node.article.title)
  }
}
