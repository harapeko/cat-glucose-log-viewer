// リンクを貼ったときの画像と、検索結果とタブに出るアイコン。絵は scripts/images.tsx で描いておき、ビルドが images/ から置く。
// ページの中には出さない（アイコンのほかは、検索と SNS のロボットだけが取りにくる）。記録を見る画面のアイコンは、ビルドで Service Worker に埋め込む
import { SITE_URL } from './paths'

/** Facebook が勧める大きさ。X と LINE でも大きく出る */
const SIZE = { width: 1200, height: 630 }

/** 画像の置き場所。ビルドは src/first-page/images/ の同じ名前のファイルを置く */
export const imagePath = (name: string) => `/images/${name}.png`

const eyeCatch = (name: string) => ({ ...SIZE, name, url: new URL(imagePath(name), SITE_URL).href })

export type EyeCatch = ReturnType<typeof eyeCatch>

/** サイトの画像。ファイルのないどの URL でも、これが出る */
export const SITE_IMAGE = eyeCatch('site')

/** CSV をダウンロードする手順のページの画像 */
export const DOWNLOAD_IMAGE = eyeCatch('download')

/** 画像を描いてある記事（slug）。画像の名前も同じ */
const DRAWN_ARTICLES: ReadonlySet<string> = new Set(['libre', 'curve', 'glucose'])

/** 検索から開ける記事の画像。描いていない記事は、サイトの画像を使う */
export const articleImage = ({ slug }: { slug: string }): EyeCatch =>
  DRAWN_ARTICLES.has(slug) ? eyeCatch(slug) : SITE_IMAGE

/** Google の検索結果とタブに出るアイコン。SVG は使えず、48px より大きい正方形が勧められている */
export const ICON = { name: 'icon', size: 192 }
