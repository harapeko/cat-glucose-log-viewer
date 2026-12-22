// 検索から開けるケアガイドの記事のページ。文章は画面のケアガイドと同じデータから作る。
// Service Worker を登録できるブラウザでは、同じ URL の画面（ArticlePage）に切り替わる
import { CHECKED_ON } from '../content/care-guide/sources'
import {
  articleRefs,
  type Citation,
  numberCitations,
  numbersFor,
  refsOf,
  signsOf,
  sourcesOf,
} from '../features/care-guide/citations'
import type { Article, Line, Ref, Table } from '../features/care-guide/model'
import { allArticles, type ArticlePlace, requireLink } from '../features/care-guide/navigation'
import type { Dictionary } from '../shared/i18n/dictionary'
import { TableRows } from '../shared/ui/TableRows'
import { articleImage } from './images'
import { SITE_URL } from './paths'
import { renderStaticPage } from './StaticPage'
import { articleData } from './structuredData'

type Words = Dictionary['careGuide']
type CitedProps = { words: Words; citations: readonly Citation[] }

const textOf = (line: Line) => (typeof line === 'string' ? line : line.text)

/** 出典の番号（下の「出典」へのリンク） */
const Marks = ({ refs, words, citations }: CitedProps & { refs: readonly Ref[] }) =>
  numbersFor(refs, citations).map((n) => (
    <sup>
      <a href={`#cite-${n}`} aria-label={words.citation(n)}>
        [{n}]
      </a>
    </sup>
  ))

/** 1文と、その出典の番号 */
const Sentence = ({ line, ...cited }: CitedProps & { line: Line }) => (
  <>
    {textOf(line)}
    <Marks refs={refsOf(line)} {...cited} />
  </>
)

/** 記事の表。CSS を使えないので、列の境目が分かるように border を付ける */
const ArticleTable = ({ table, ...cited }: CitedProps & { table: Table }) => (
  <table border={1}>
    <caption>
      {table.caption}
      <Marks refs={table.refs} {...cited} />
    </caption>
    <TableRows head={table.head} rows={table.rows} />
  </table>
)

const Section = ({ title, lines, ...cited }: CitedProps & { title: string; lines?: readonly Line[] | undefined }) =>
  lines ? (
    <>
      <h2>{title}</h2>
      <ul>
        {lines.map((line) => (
          <li>
            <Sentence line={line} {...cited} />
          </li>
        ))}
      </ul>
    </>
  ) : null

/** 出典の一覧と、資料ごとの書誌・発行・訂正情報・使用条件。このページだけを開いた人にも出典の条件が分かるようにする */
const Sources = ({ words, citations }: CitedProps) => (
  <>
    <h2>{words.sources}</h2>
    <ol>
      {citations.map(({ number, source, part }) => (
        <li id={`cite-${number}`}>
          {source.short}：<a href={part.url}>{part.label}</a>
        </li>
      ))}
    </ol>
    <dl>
      {sourcesOf(citations).map((source) => (
        <>
          <dt>{source.title}</dt>
          <dd>{source.citation}</dd>
          <dd>{words.published(source.published, source.updated)}</dd>
          <dd>{words.corrigendum(source.corrigendum)}</dd>
          {source.license && (
            <>
              <dd>
                {words.sourceLabels.license}: <a href={source.license.url}>{source.license.name}</a>
              </dd>
              <dd>
                {words.sourceLabels.changes}: {source.license.changes}
              </dd>
            </>
          )}
        </>
      ))}
    </dl>
  </>
)

/** 関連ページ。記事のほかのページは Service Worker がないと開けないので、リンクしない */
const Related = ({ words, slugs }: { words: Words; slugs: readonly string[] }) => {
  const hrefs = new Set(allArticles().map(({ href }) => href))
  return (
    <>
      <h2>{words.related}</h2>
      <ul>
        {slugs
          .map(requireLink)
          .filter(({ href }) => hrefs.has(href))
          .map(({ href, title, context }) => (
            <li>
              <a href={href}>{title}</a>（{context}）
            </li>
          ))}
      </ul>
    </>
  )
}

const ArticleBody = ({ article, ...cited }: CitedProps & { article: Article }) => {
  const { words } = cited
  return (
    <>
      <h1>{article.title}</h1>
      <p>
        <strong>
          <Sentence line={signsOf(article) ?? words.emergencyNotice} {...cited} />
        </strong>
      </p>
      <h2>{words.conclusion}</h2>
      <p>
        <Sentence line={article.conclusion} {...cited} />
      </p>
      {article.table && <ArticleTable table={article.table} {...cited} />}
      <Section title={words.know} lines={article.know} {...cited} />
      <Section title={words.care} lines={article.care} {...cited} />
      <Section title={words.askVet} lines={article.askVet} {...cited} />
      <Section title={words.unverified} lines={article.unverified} {...cited} />
    </>
  )
}

/** 記事のページの HTML。ビルドのときに辞書と記事のデータから作る */
export const renderSearchPage = (dictionary: Dictionary, place: ArticlePlace): Promise<string> => {
  const { category, topic, article, href } = place
  const words = dictionary.careGuide
  const cited = { words, citations: numberCitations(articleRefs(article)) }
  const description = textOf(article.conclusion)
  const url = new URL(href, SITE_URL).href
  const image = articleImage(article)
  return renderStaticPage({
    dictionary,
    type: 'article',
    title: `${article.title} | ${words.searchName}`,
    description,
    url,
    image,
    structuredData: articleData({ brand: dictionary.brand, title: article.title, description, image, url }),
    children: (
      <>
        <p>
          <a href="/">{dictionary.brand}</a> › {words.title} › {category.title} › {topic.title}
        </p>
        <ArticleBody article={article} {...cited} />
        <Sources {...cited} />
        <p>{words.checkedOn(dictionary.dates.date(CHECKED_ON))}</p>
        <Related words={words} slugs={article.related} />
        <p>{words.generalNotice}</p>
        <hr />
        <p>{dictionary.firstPage.description}</p>
        <p>{dictionary.footer}</p>
      </>
    ),
  })
}
