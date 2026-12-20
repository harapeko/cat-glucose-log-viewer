// 最初のページ（index.html）。置き場所は、ファイルのないどの URL にもこれを返す。
// Service Worker を登録して同じ URL を開き直し、画面はタブの中で Hono が描く。
// Service Worker を使わない検索エンジンや、開けないブラウザには、ここに書いたサイトの説明だけが届く。
import { CHECKED_ON } from '../content/care-guide/sources'
import { EnglishNote } from '../features/about/EnglishNote'
import { searchArticles } from '../features/care-guide/navigation'
import { LIBREVIEW_URL } from '../features/import/paths'
import type { Dictionary } from '../shared/i18n/dictionary'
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

/** CSV のダウンロードのしかた（図のない、取り込みの画面と同じ文） */
const Download = ({ words }: { words: Dictionary['importCsv']['download'] }) => (
  <>
    <h2>{words.title}</h2>
    <ol>
      <li>
        <a href={LIBREVIEW_URL}>{words.login.link}</a>
        {words.login.after}
      </li>
      <li>{words.open}</li>
      <li>{words.save}</li>
    </ol>
    <p>{words.asIs}</p>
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

/** 検索から開ける記事へのリンク。検索ロボットが記事を見つけられるようにする */
const ArticleLinks = ({ title }: { title: string }) => (
  <>
    <h2>{title}</h2>
    <ul>
      {searchArticles().map(({ href, article }) => (
        <li>
          <a href={href}>{article.title}</a>
        </li>
      ))}
    </ul>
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
        <Download words={importCsv.download} />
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
