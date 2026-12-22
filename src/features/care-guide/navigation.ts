import { CARE_GUIDE } from '../../content/care-guide'
import type { Article, Category, Topic } from './model'

export const GUIDE_ROOT = '/care'

/** URL のパスから見つかったページ */
export type GuideNode =
  | { kind: 'top' }
  | { kind: 'category'; category: Category }
  | { kind: 'topic'; category: Category; topic: Topic }
  | { kind: 'article'; category: Category; topic: Topic; article: Article }

export type Crumb = { href: string; label: string }

/** 前後のページとしてたどる単位（記事と、専用画面の話題） */
type Leaf = { href: string; title: string }

export const categoryHref = (category: Category) => `${GUIDE_ROOT}/${category.id}`
export const topicHref = (category: Category, topic: Topic) => `${categoryHref(category)}/${topic.slug}`
export const articleHref = (category: Category, topic: Topic, article: Article) =>
  `${topicHref(category, topic)}/${article.slug}`

/** 'daily/insulin/before' のような slug の並び（/care のあと）からページを探す。なければ null */
export const resolve = (path: string): GuideNode | null => {
  const [categoryId, topicSlug, articleSlug, ...rest] = path.split('/').filter(Boolean)
  if (categoryId === undefined) return { kind: 'top' }
  const category = CARE_GUIDE.find((c) => c.id === categoryId)
  if (!category || rest.length > 0) return null
  if (topicSlug === undefined) return { kind: 'category', category }
  const topic = category.topics.find((t) => t.slug === topicSlug)
  if (!topic) return null
  if (articleSlug === undefined) return { kind: 'topic', category, topic }
  const article = topic.articles.find((a) => a.slug === articleSlug)
  return article ? { kind: 'article', category, topic, article } : null
}

/** パンくず（いま見ているページは含めない）。rootLabel はケアガイドのトップの名前 */
export const breadcrumbs = (node: GuideNode, rootLabel: string): Crumb[] => {
  if (node.kind === 'top') return []
  const crumbs: Crumb[] = [{ href: GUIDE_ROOT, label: rootLabel }]
  if (node.kind === 'category') return crumbs
  crumbs.push({ href: categoryHref(node.category), label: node.category.title })
  if (node.kind === 'article') crumbs.push({ href: topicHref(node.category, node.topic), label: node.topic.title })
  return crumbs
}

const LEAVES: readonly Leaf[] = CARE_GUIDE.flatMap((category) =>
  category.topics.flatMap((topic) =>
    topic.special
      ? [{ href: topicHref(category, topic), title: topic.title }]
      : topic.articles.map((article) => ({ href: articleHref(category, topic, article), title: article.title })),
  ),
)

/** 目次の順で、前と次のページ（記事・専用画面）。端ではそれぞれ null */
export const neighbors = (href: string): { prev: Leaf | null; next: Leaf | null } => {
  const i = LEAVES.findIndex((leaf) => leaf.href === href)
  if (i < 0) return { prev: null, next: null }
  return { prev: LEAVES[i - 1] ?? null, next: LEAVES[i + 1] ?? null }
}

/** 関連ページへのリンク。同じ題名の記事を見分けられるよう、どこにあるか（context）も持つ */
type RelatedLink = Leaf & { context: string }

/** 関連ページの slug（'daily/insulin/before' や 'learn/references'）をリンクにする。見つからなければ null */
export const relatedLink = (slug: string): RelatedLink | null => {
  const node = resolve(slug)
  if (node?.kind === 'article')
    return {
      href: articleHref(node.category, node.topic, node.article),
      title: node.article.title,
      context: `${node.category.title} › ${node.topic.title}`,
    }
  if (node?.kind === 'topic')
    return { href: topicHref(node.category, node.topic), title: node.topic.title, context: node.category.title }
  return null
}

/** slug からリンクを作る。存在しない slug は書き間違いなので、表示する前に止める */
export const requireLink = (slug: string): RelatedLink => {
  const link = relatedLink(slug)
  if (!link) throw new Error(`ケアガイドにないページです: ${slug}`)
  return link
}

/** 緊急時の記事（トップから直接たどれるようにする） */
export const emergencyArticles = (): Leaf[] =>
  CARE_GUIDE.flatMap((category) =>
    category.topics.flatMap((topic) =>
      topic.articles
        .filter((article) => article.emergency)
        .map((article) => ({ href: articleHref(category, topic, article), title: article.title })),
    ),
  )

/** 記事と、その置き場所 */
export type ArticlePlace = { category: Category; topic: Topic; article: Article; href: string }

/** すべての記事 */
export const allArticles = (): ArticlePlace[] =>
  CARE_GUIDE.flatMap((category) =>
    category.topics.flatMap((topic) =>
      topic.articles.map((article) => ({ category, topic, article, href: articleHref(category, topic, article) })),
    ),
  )

/** 検索から開ける静的なページも作る記事 */
export const searchArticles = (): ArticlePlace[] => allArticles().filter(({ article }) => article.onSearchPage)

/** すべてのページの URL（テストとサイトの巡回用） */
export const allGuideHrefs = (): string[] => [
  GUIDE_ROOT,
  ...CARE_GUIDE.flatMap((category) => [
    categoryHref(category),
    ...category.topics.flatMap((topic) => [
      topicHref(category, topic),
      ...topic.articles.map((article) => articleHref(category, topic, article)),
    ]),
  ]),
]
