// 検索エンジンに、サイトの名前と記事の題・画像を伝えるデータ（schema.org の JSON-LD）。
// ページに書いてあることだけを伝える。評価や、確かめていない日付は入れない
import { articleImage } from './images'
import { SITE_URL } from './paths'

type Data = Readonly<Record<string, unknown>>

const CONTEXT = 'https://schema.org'
/** リポジトリを置いているアカウント（LICENSE の名前と同じ） */
const AUTHOR = { '@type': 'Person', name: 'harapeko', url: 'https://github.com/harapeko' }

/** 検索結果に出るサイトの名前。日本語の名前が使えないときの代わりに、英語の名前とドメインも伝える */
export const siteData = (name: string): Data[] => [
  {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name,
    alternateName: ['cat-glucose-log-viewer', new URL(SITE_URL).hostname],
    url: SITE_URL,
  },
]

type ArticleProps = { brand: string; article: { slug: string; title: string }; description: string; url: string }

/** 記事の題・画像と、サイトの中での場所。間のケアガイドの目次は検索に出していないので、場所に入れない */
export const articleData = ({ brand, article, description, url }: ArticleProps): Data[] => [
  {
    '@context': CONTEXT,
    '@type': 'Article',
    headline: article.title,
    description,
    image: articleImage(article).url,
    author: AUTHOR,
    mainEntityOfPage: url,
  },
  {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: brand, item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: article.title },
    ],
  },
]

/** <script> の中に置く文字列。文の中の < で <script> が閉じないようにする */
export const toJsonLd = (data: Data): string => JSON.stringify(data).replaceAll('<', String.raw`\u003c`)
