// 最初のページ（index.html）。置き場所はどの URL にもこれを返す。
// Service Worker を登録して同じ URL を開き直し、画面はタブの中で Hono が描く。
// Service Worker を使わない検索エンジンや、開けないブラウザには、ここに書いたサイトの説明だけが届く。
import { CHECKED_ON } from '../content/care-guide/sources'
import { EnglishNote } from '../features/about/EnglishNote'
import { LIBREVIEW_URL } from '../features/import/paths'
import type { Dictionary } from '../shared/i18n/dictionary'
import { Head } from '../shared/layout/Head'
import { CANNOT_OPEN_ID, REGISTER_PATH, SITE_URL } from './paths'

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
export const renderFirstPage = async (dictionary: Dictionary): Promise<string> => {
  const { lang, brand, pageTitle, firstPage, cannotOpen, footer, about, importCsv } = dictionary
  const page = (
    <html lang={lang}>
      <Head title={pageTitle(firstPage.title, brand)}>
        <meta name="description" content={firstPage.description} />
        {/* どの URL でも同じページが返るので、検索には正式な URL としてトップを伝える */}
        <link rel="canonical" href={SITE_URL} />
        <script src={REGISTER_PATH} defer />
      </Head>
      <body>
        <h1>{brand}</h1>
        <CannotOpen text={cannotOpen} />
        <p>{firstPage.description}</p>
        <p>{firstPage.start}</p>
        <p>{firstPage.limits}</p>
        <Download words={importCsv.download} />
        <Pages words={firstPage.pages} />
        <AboutSections dictionary={dictionary} />
        <hr />
        <p>{footer}</p>
        <EnglishNote words={about.english} />
      </body>
    </html>
  )
  return `<!DOCTYPE html>${await page.toString()}`
}
