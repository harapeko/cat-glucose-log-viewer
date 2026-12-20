// 検索から開ける記事のページ（記録の見方の記事だけ）。文章は画面のケアガイドと同じデータから作る。
// Service Worker を登録できるブラウザでは、同じ URL の画面（ArticlePage）に切り替わる
import { CHECKED_ON } from '../content/care-guide/sources'
import {
  articleRefs,
  type Citation,
  numberCitations,
  numbersFor,
  refsOf,
  sourcesOf,
} from '../features/care-guide/citations'
import type { Article, Line } from '../features/care-guide/model'
import { type ArticlePlace, searchArticles } from '../features/care-guide/navigation'
import type { Dictionary } from '../shared/i18n/dictionary'
import { articleImage } from './images'
import { SITE_URL } from './paths'
import { renderStaticPage } from './StaticPage'
import { articleData } from './structuredData'

type Words = Dictionary['careGuide']
type CitedProps = { words: Words; citations: readonly Citation[] }

const textOf = (line: Line) => (typeof line === 'string' ? line : line.text)

/** 1文と、その出典の番号（下の「出典」へのリンク） */
const Sentence = ({ line, words, citations }: CitedProps & { line: Line }) => (
  <>
    {textOf(line)}
    {numbersFor(refsOf(line), citations).map((n) => (
      <sup>
        <a href={`#cite-${n}`} aria-label={words.citation(n)}>
          [{n}]
        </a>
      </sup>
    ))}
  </>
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

/** 検索から開けるほかの記事。ほかのページは Service Worker がないと開けないので、リンクしない */
const Related = ({ words, href }: { words: Words; href: string }) => (
  <>
    <h2>{words.related}</h2>
    <ul>
      {searchArticles()
        .filter((place) => place.href !== href)
        .map((place) => (
          <li>
            <a href={place.href}>{place.article.title}</a>
          </li>
        ))}
    </ul>
  </>
)

const ArticleBody = ({ article, ...cited }: CitedProps & { article: Article }) => {
  const { words } = cited
  return (
    <>
      <h1>{article.title}</h1>
      {article.signs && (
        <p>
          <strong>
            <Sentence line={article.signs} {...cited} />
          </strong>
        </p>
      )}
      <h2>{words.conclusion}</h2>
      <p>
        <Sentence line={article.conclusion} {...cited} />
      </p>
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
  // 表は描けない。落としたまま公開しないよう、表のある記事を選んだらビルドを止める
  if (article.table) throw new Error(`表のある記事は検索用のページにできません: ${href}`)
  const cited = { words, citations: numberCitations(articleRefs(article)) }
  const description = textOf(article.conclusion)
  const url = new URL(href, SITE_URL).href
  return renderStaticPage({
    dictionary,
    type: 'article',
    title: `${article.title} | ${words.searchName}`,
    description,
    url,
    image: articleImage(article),
    structuredData: articleData({ brand: dictionary.brand, article, description, url }),
    children: (
      <>
        <p>
          <a href="/">{dictionary.brand}</a> › {words.title} › {category.title} › {topic.title}
        </p>
        <ArticleBody article={article} {...cited} />
        <Sources {...cited} />
        <p>{words.checkedOn(dictionary.dates.date(CHECKED_ON))}</p>
        <Related words={words} href={href} />
        <p>{words.generalNotice}</p>
        <hr />
        <p>{dictionary.firstPage.description}</p>
        <p>{dictionary.footer}</p>
      </>
    ),
  })
}
