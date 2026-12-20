// 静的ファイルとして置くページの外枠。Service Worker を登録して同じ URL を開き直すスクリプトと、検索に伝える題・説明・正式な URL を持つ。
// 静的ファイルには CSS の nonce を付けられない（CSP）ので、見た目は付けない
import type { Child } from 'hono/jsx'
import type { Dictionary } from '../shared/i18n/dictionary'
import { Head } from '../shared/layout/Head'
import { REGISTER_PATH } from './paths'

type Props = { dictionary: Dictionary; title: string; description: string; url: string; children: Child }

const StaticPage = ({ dictionary, title, description, url, children }: Props) => (
  <html lang={dictionary.lang}>
    <Head title={dictionary.pageTitle(title, dictionary.brand)}>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <script src={REGISTER_PATH} defer />
    </Head>
    <body>{children}</body>
  </html>
)

/** 静的なページの HTML。ビルドのときに辞書から作る */
export const renderStaticPage = async (props: Props): Promise<string> =>
  `<!DOCTYPE html>${await (<StaticPage {...props} />).toString()}`
