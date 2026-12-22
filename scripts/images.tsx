// リンクを貼ったときの画像と、検索結果に出るアイコンを描き、src/first-page/images/ に PNG で置く。
// GitHub のリポジトリに出す画像（.github/social-preview.png）も描く。これは GitHub の設定画面で、手で入れ直す。
// 題・猫の絵・色を変えたときだけ、手元で走らせる（bun run images）。文字は Mac に入っているフォントで描くので、ビルドでは作らない
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { Hono } from 'hono'
import { css, cx, Style } from 'hono/css'
import type { Child } from 'hono/jsx'
import { searchArticles } from '../src/features/care-guide/navigation'
import { articleImage, DOWNLOAD_IMAGE, ICON, SITE_IMAGE } from '../src/first-page/images'
import { Face } from '../src/shared/cats/Cat'
import { ja } from '../src/shared/i18n/ja'
import { globalStyles } from '../src/shared/layout/theme'
import { LAND, Landscape, SCENES } from './images/Scenes'

const ROOT = join(import.meta.dir, '..')
const sitePath = (name: string) => `src/first-page/images/${name}.png`
const bodyClass = css`
  width: ${SITE_IMAGE.width}px;
  height: ${SITE_IMAGE.height}px;
  background: var(--sky);
  text-align: center;
  & svg {
    position: absolute;
    inset: 0;
  }
  & p {
    position: relative;
    /* Slack などが切り取る、まん中の正方形（630px）に収める。長い題は、言葉の切れ目で2行に分ける */
    width: 620px;
    margin: 44px auto 0;
    font: 700 76px/1.2 var(--title-font);
    white-space: pre-line;
    word-break: auto-phrase;
    text-wrap: balance;
  }
  & p + p {
    margin-top: 12px;
    font-size: 30px;
  }
`

/** GitHub のトピックのページは、PC の幅で上下を 87px ずつ切る。残る帯に収まるよう、題を1行にして絵を上げる */
const gitHubClass = css`
  & p {
    margin-top: 104px;
    font-size: 62px;
  }
  & p + p {
    margin-top: 8px;
  }
`
const GITHUB_LIFT = 7

/** CSV の手順の長い題を、まん中の正方形に2行で収める */
const longClass = css`
  & p {
    margin-top: 84px;
    font-size: 54px;
  }
  & p + p {
    margin-top: 16px;
  }
`

type EyeCatchProps = { name: string; title: string; line: string; gitHub?: boolean; long?: boolean }

const EyeCatch = ({ name, title, line, gitHub = false, long = false }: EyeCatchProps) => (
  <html lang="ja">
    <head>
      <Style />
    </head>
    <body class={globalStyles}>
      <div class={cx(bodyClass, gitHub && gitHubClass, long && longClass)}>
        <svg viewBox={`0 0 ${LAND.width} ${LAND.height}`} shape-rendering="crispEdges">
          <g transform={`translate(0 ${gitHub ? -GITHUB_LIFT : 0})`}>
            <Landscape />
            {SCENES[name]}
          </g>
        </svg>
        <p>{title}</p>
        <p>{line}</p>
      </div>
    </body>
  </html>
)

/** 顔（14×11）を、16ドットの四角のまん中に置く。タブの大きさ（16px）では1ドットが1px になる */
const Icon = () => (
  <html lang="ja">
    <head>
      <Style />
    </head>
    <body class={globalStyles}>
      <svg width={ICON.size} height={ICON.size} viewBox="0 0 16 16" shape-rendering="crispEdges">
        <rect width={16} height={16} fill="var(--sky)" />
        <Face cat="chatora" x={1} y={3} />
      </svg>
    </body>
  </html>
)

const browser = await chromium.launch()
// 動きを減らす設定にして、しっぽとまばたきを止める
const page = await browser.newPage({ reducedMotion: 'reduce' })
const shoot = async (path: string, width: number, height: number, picture: Child) => {
  await page.setViewportSize({ width, height })
  // hono/css の CSS は、Hono のレスポンスとして描いたときに <style> に入る
  const app = new Hono().get('/', (c) => c.html(<>{picture}</>))
  await page.setContent(await (await app.request('/')).text())
  await page.screenshot({ path: join(ROOT, path) })
}
const shootEyeCatch = (name: string, title: string, line: string) =>
  shoot(sitePath(name), SITE_IMAGE.width, SITE_IMAGE.height, <EyeCatch name={name} title={title} line={line} />)

await shoot(sitePath(ICON.name), ICON.size, ICON.size, <Icon />)
await shootEyeCatch(SITE_IMAGE.name, ja.brand.replace('ログ', '\nログ'), ja.firstPage.title)
await shoot(
  sitePath(DOWNLOAD_IMAGE.name),
  DOWNLOAD_IMAGE.width,
  DOWNLOAD_IMAGE.height,
  <EyeCatch
    name={DOWNLOAD_IMAGE.name}
    title={ja.importCsv.downloadPage.title.replace('ダウンロード', '\nダウンロード')}
    line={ja.brand}
    long
  />,
)
for (const { article } of searchArticles().filter((place) => articleImage(place.article) !== SITE_IMAGE))
  await shootEyeCatch(articleImage(article).name, article.title, ja.careGuide.searchName)
await shoot(
  '.github/social-preview.png',
  SITE_IMAGE.width,
  SITE_IMAGE.height,
  <EyeCatch name="gitHub" title={ja.brand} line={ja.firstPage.title} gitHub />,
)
await browser.close()
