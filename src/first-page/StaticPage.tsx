// 静的ファイルとして置くページの外枠。Service Worker を登録して同じ URL を開き直すスクリプトと、
// 検索と SNS に伝える題・説明・正式な URL・画像を持つ。
// 静的ファイルには CSS の nonce を付けられない（CSP）ので、見た目は付けない
import type { Child } from 'hono/jsx'
import type { Dictionary } from '../shared/i18n/dictionary'
import { Head } from '../shared/layout/Head'
import { type EyeCatch, ICON, imagePath } from './images'
import { REGISTER_PATH } from './paths'
import { toJsonLd } from './structuredData'

type PageInfo = {
  dictionary: Dictionary
  /** Open Graph の種類 */
  type: 'website' | 'article'
  title: string
  description: string
  url: string
  image: EyeCatch
  structuredData: readonly Parameters<typeof toJsonLd>[0][]
}

/** リンクを貼ったときの題・説明・画像（Open Graph）。X も、大きい画像で出す指定のほかは、これを読む */
const LinkPreview = ({ dictionary, type, title, description, url, image }: Omit<PageInfo, 'structuredData'>) => (
  <>
    <meta property="og:type" content={type} />
    <meta property="og:site_name" content={dictionary.brand} />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={image.url} />
    <meta property="og:image:width" content={String(image.width)} />
    <meta property="og:image:height" content={String(image.height)} />
    <meta property="og:image:alt" content={dictionary.firstPage.imageAlt} />
    <meta name="twitter:card" content="summary_large_image" />
  </>
)

const StaticPage = ({ children, structuredData, ...info }: PageInfo & { children: Child }) => {
  const { dictionary, title, description, url } = info
  return (
    <html lang={dictionary.lang}>
      <Head title={dictionary.pageTitle(title, dictionary.brand)}>
        <meta name="description" content={description} />
        <meta name="robots" content="max-image-preview:large" />
        <link rel="canonical" href={url} />
        <link rel="icon" type="image/png" sizes={`${ICON.size}x${ICON.size}`} href={imagePath(ICON.name)} />
        <LinkPreview {...info} />
        {structuredData.map((data) => (
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />
        ))}
        <script src={REGISTER_PATH} defer />
      </Head>
      <body>{children}</body>
    </html>
  )
}

/** 静的なページの HTML。ビルドのときに辞書から作る */
export const renderStaticPage = async (props: PageInfo & { children: Child }): Promise<string> =>
  `<!DOCTYPE html>${await (<StaticPage {...props} />).toString()}`
