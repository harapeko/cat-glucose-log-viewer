// 最初のページ（index.html）。置き場所はどの URL にもこれを返す。
// Service Worker を登録して同じ URL を開き直し、画面はタブの中で Hono が描く。
// Service Worker を使わない検索エンジンや、開けないブラウザには、ここに書いたサイトの説明だけが届く。
import { EnglishNote } from '../features/about/EnglishNote'
import type { Dictionary } from '../shared/i18n/dictionary'
import { Head } from '../shared/layout/Head'
import { CANNOT_OPEN_ID, REGISTER_PATH, SITE_URL } from './paths'

/** 最初のページの HTML。ビルドのときに辞書から作る */
export const renderFirstPage = async (dictionary: Dictionary): Promise<string> => {
  const { lang, siteName, brand, firstPage, cannotOpen, footer, about } = dictionary
  const page = (
    <html lang={lang}>
      <Head title={siteName}>
        <meta name="description" content={firstPage.description} />
        {/* どの URL でも同じページが返るので、検索には正式な URL としてトップを伝える */}
        <link rel="canonical" href={SITE_URL} />
        <script src={REGISTER_PATH} defer />
      </Head>
      <body>
        <h1>{brand}</h1>
        <p>{firstPage.description}</p>
        <p>{firstPage.pages}</p>
        <p id={CANNOT_OPEN_ID} hidden>
          {cannotOpen}
        </p>
        <noscript>
          <p>{cannotOpen}</p>
        </noscript>
        <p>{footer}</p>
        <EnglishNote words={about.english} />
      </body>
    </html>
  )
  return `<!DOCTYPE html>${await page.toString()}`
}
