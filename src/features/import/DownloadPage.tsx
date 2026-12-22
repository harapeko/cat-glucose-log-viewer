import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { ExternalLink } from '../../shared/ui/ExternalLink'
import { PageHeader } from '../../shared/ui/PageHeader'
import { DownloadCard } from './DownloadSteps'
import { IMPORT_PATH } from './paths'

const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  @media print {
    gap: 8px;
  }
`
const textClass = css`
  max-width: 760px;
  overflow-wrap: anywhere;
  & p,
  & ul {
    margin: 0;
  }
  & p + p,
  & ul + p {
    margin-top: 10px;
  }
  & ul {
    padding-left: 1.4em;
  }
  & li + li {
    margin-top: 6px;
  }
`

const Items = ({ title, items }: { title: string; items: readonly string[] }) => (
  <Card title={title}>
    <div class={textClass}>
      <ul>
        {items.map((item) => (
          <li>{item}</li>
        ))}
      </ul>
    </div>
  </Card>
)

/** LibreView から CSV をダウンロードする手順のページ。検索からは、同じ文の静的なページ（src/first-page/downloadPage.tsx）が先に開く */
export const DownloadPage = () => {
  const dictionary = useDictionary()
  const { title: importTitle, downloadPage: t } = dictionary.importCsv
  return (
    <>
      <PageHeader title={t.title} />
      <div class={stackClass}>
        <div class={textClass}>
          <p>{t.lead}</p>
          <p>{t.device}</p>
        </div>
        <Items {...t.before} />
        <DownloadCard />
        <Items {...t.contents} />
        <Card title={t.after.title}>
          <div class={textClass}>
            <p>{t.after.text}</p>
            <p>
              <a href={IMPORT_PATH}>{importTitle}</a>
            </p>
          </div>
        </Card>
        <Card title={t.sources.title}>
          <div class={textClass}>
            <ul>
              {t.sources.items.map(({ label, url }) => (
                <li>
                  <ExternalLink href={url} label={label} />
                </li>
              ))}
            </ul>
            <p>{t.sources.checked(dictionary.dates.date(t.sources.checkedOn))}</p>
          </div>
        </Card>
      </div>
    </>
  )
}
