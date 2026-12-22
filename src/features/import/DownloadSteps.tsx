import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { ExternalLink } from '../../shared/ui/ExternalLink'
import { LoginFigure, OpenFigure, SaveFigure } from './DownloadFigures'
import { DOWNLOAD_PATH, LIBREVIEW_URL } from './paths'

const wrapClass = css`
  margin-top: var(--section-gap);
`
const listClass = css`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin: 0;
  padding-left: 1.4em;
`
const stepClass = css`
  & p {
    margin: 0 0 8px;
  }
  /* 3つ並ぶ幅では、文が1行でも3行でも図の高さをそろえる */
  @media (min-width: 900px) {
    & p {
      min-height: 4.8em;
    }
  }
`
const noteClass = css`
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 13px;
`
const moreClass = css`
  margin: 16px 0 0;
`

/** LibreView から CSV をダウンロードする手順と図 */
export const DownloadCard = ({ children }: { children?: Child }) => {
  const t = useDictionary().importCsv.download
  return (
    <Card title={t.title}>
      <ol class={listClass}>
        <li class={stepClass}>
          <p>
            <ExternalLink href={LIBREVIEW_URL} label={t.login.link} />
            {t.login.after}
          </p>
          <LoginFigure />
        </li>
        <li class={stepClass}>
          <p>{t.open}</p>
          <OpenFigure />
        </li>
        <li class={stepClass}>
          <p>{t.save}</p>
          <SaveFigure />
        </li>
      </ol>
      <p class={noteClass}>
        {t.asIs}
        {t.figureNote}
      </p>
      {children}
    </Card>
  )
}

/** CSV を選ぶ画面に出す手順。くわしいことは手順のページに書く */
export const DownloadSteps = () => {
  const { download, downloadPage } = useDictionary().importCsv
  return (
    <div class={cx(wrapClass, 'no-print')}>
      <DownloadCard>
        <p class={moreClass}>
          {download.more.before}
          <a href={DOWNLOAD_PATH}>{downloadPage.title}</a>
          {download.more.after}
        </p>
      </DownloadCard>
    </div>
  )
}
