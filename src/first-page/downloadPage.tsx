// CSV をダウンロードする手順の、検索から開ける静的なページ。文は画面（DownloadPage）と同じ辞書から作る。
// Service Worker を登録できるブラウザでは、同じ URL の画面に切り替わる
import { DOWNLOAD_PATH } from '../features/import/paths'
import type { Dictionary } from '../shared/i18n/dictionary'
import { DownloadList } from './DownloadList'
import { DOWNLOAD_IMAGE } from './images'
import { SITE_URL } from './paths'
import { renderStaticPage } from './StaticPage'
import { articleData } from './structuredData'

const Items = ({ title, items }: { title: string; items: readonly string[] }) => (
  <>
    <h2>{title}</h2>
    <ul>
      {items.map((item) => (
        <li>{item}</li>
      ))}
    </ul>
  </>
)

/** 手順のページの HTML。ビルドのときに辞書から作る */
export const renderDownloadPage = (dictionary: Dictionary): Promise<string> => {
  const { brand, importCsv, dates, firstPage, footer } = dictionary
  const words = importCsv.downloadPage
  const url = new URL(DOWNLOAD_PATH, SITE_URL).href
  return renderStaticPage({
    dictionary,
    type: 'article',
    title: words.title,
    description: words.lead,
    url,
    image: DOWNLOAD_IMAGE,
    structuredData: articleData({
      brand,
      article: { slug: DOWNLOAD_IMAGE.name, title: words.title },
      description: words.lead,
      url,
    }),
    children: (
      <>
        <p>
          <a href="/">{brand}</a>
        </p>
        <h1>{words.title}</h1>
        <p>{words.lead}</p>
        <p>{words.device}</p>
        <Items {...words.before} />
        <DownloadList words={importCsv.download} />
        <Items {...words.contents} />
        <h2>{words.after.title}</h2>
        <p>{words.after.text}</p>
        <p>
          <a href="/">{firstPage.title}</a>
        </p>
        <h2>{words.sources.title}</h2>
        <ul>
          {words.sources.items.map(({ label, url: source }) => (
            <li>
              <a href={source}>{label}</a>
            </li>
          ))}
        </ul>
        <p>{words.sources.checked(dates.date(words.sources.checkedOn))}</p>
        <hr />
        <p>{footer}</p>
      </>
    ),
  })
}
