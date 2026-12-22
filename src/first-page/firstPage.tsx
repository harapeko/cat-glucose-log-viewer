// 最初のページ（index.html）。置き場所は、ファイルのないどの URL にもこれを返す。
// Service Worker を登録して同じ URL を開き直し、画面はタブの中で Hono が描く。
// Service Worker を使わない検索エンジンや、開けないブラウザには、ここに書いたサイトの説明だけが届く。
import { CHECKED_ON } from '../content/care-guide/sources'
import { EnglishNote } from '../features/about/EnglishNote'
import { CARE_GUIDE } from '../content/care-guide'
import { articleHref } from '../features/care-guide/navigation'
import { DOWNLOAD_PATH } from '../features/import/paths'
import type { Dictionary } from '../shared/i18n/dictionary'
import { DownloadList } from './DownloadList'
import { SITE_IMAGE } from './images'
import { CANNOT_OPEN_ID, SITE_URL } from './paths'
import { renderStaticPage } from './StaticPage'
import { siteData } from './structuredData'

/** 開けないブラウザに見せる文。検索ロボットにも見えうるので、検索結果の抜き書きには使わせない */
const CannotOpen = ({ text }: { text: string }) => (
  <div data-nosnippet>
    <p id={CANNOT_OPEN_ID} hidden>
      {text}
    </p>
    <noscript>
      <p>{text}</p>
    </noscript>
  </div>
)

/** CSV のダウンロードのしかたと、手順のページへのリンク */
const Download = ({ words }: { words: Dictionary['importCsv'] }) => (
  <>
    <DownloadList words={words.download} />
    <p>
      {words.download.more.before}
      <a href={DOWNLOAD_PATH}>{words.downloadPage.title}</a>
      {words.download.more.after}
    </p>
  </>
)

const Pages = ({ words }: { words: Dictionary['firstPage']['pages'] }) => (
  <>
    <h2>{words.title}</h2>
    <ul>
      {words.items.map(({ name, text }) => (
        <li>
          {name}: {text}
        </li>
      ))}
    </ul>
  </>
)

/** 検索から開ける記事へのリンクを、話題ごとに並べる。検索ロボットが記事を見つけられるようにする */
const ArticleLinks = ({ title }: { title: string }) => (
  <>
    <h2>{title}</h2>
    {CARE_GUIDE.map((category) => (
      <>
        <h3>{category.title}</h3>
        <ul>
          {category.topics
            .filter((topic) => topic.articles.length > 0)
            .map((topic) => (
              <li>
                {topic.title}:{' '}
                {topic.articles.map((article, i) => (
                  <>
                    {i > 0 && ' / '}
                    <a href={articleHref(category, topic, article)}>{article.title}</a>
                  </>
                ))}
              </li>
            ))}
        </ul>
      </>
    ))}
  </>
)

/** 「このサイトについて」のうち、最初のページにも出すもの */
const AboutSections = ({ dictionary }: { dictionary: Dictionary }) =>
  dictionary.about.sections
    .filter((section) => section.onFirstPage)
    .map((section) => (
      <>
        <h2>{section.title}</h2>
        {[section.body(dictionary.dates.date(CHECKED_ON))].flat().map((paragraph) => (
          <p>{paragraph}</p>
        ))}
      </>
    ))

/** 最初のページの HTML。ビルドのときに辞書から作る */
export const renderFirstPage = (dictionary: Dictionary): Promise<string> => {
  const { brand, firstPage, cannotOpen, footer, about, importCsv } = dictionary
  return renderStaticPage({
    dictionary,
    type: 'website',
    title: firstPage.title,
    description: firstPage.description,
    // ファイルのないどの URL でも同じページが返るので、検索には正式な URL としてトップを伝える
    url: SITE_URL,
    image: SITE_IMAGE,
    structuredData: siteData(brand),
    children: (
      <>
        <h1>{brand}</h1>
        <CannotOpen text={cannotOpen} />
        <p>{firstPage.description}</p>
        <p>{firstPage.start}</p>
        <p>{firstPage.limits}</p>
        <Download words={importCsv} />
        <Pages words={firstPage.pages} />
        <ArticleLinks title={firstPage.articles} />
        <AboutSections dictionary={dictionary} />
        <hr />
        <p>{footer}</p>
        <EnglishNote words={about.english} />
      </>
    ),
  })
}
