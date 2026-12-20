import { css, cx } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { ExternalLink } from '../../shared/ui/ExternalLink'
import { LoginFigure, OpenFigure, SaveFigure } from './DownloadFigures'
import { LIBREVIEW_URL } from './paths'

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

/** LibreView から CSV をダウンロードする手順 */
export const DownloadSteps = () => {
  const t = useDictionary().importCsv.download
  return (
    <div class={cx(wrapClass, 'no-print')}>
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
      </Card>
    </div>
  )
}
