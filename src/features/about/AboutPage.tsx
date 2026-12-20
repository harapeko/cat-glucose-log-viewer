import { css } from 'hono/css'
import { CHECKED_ON } from '../../content/care-guide/sources'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'

const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  max-width: 760px;
  @media print {
    gap: 8px;
  }
`
const bodyClass = css`
  overflow-wrap: anywhere;
  & p {
    margin: 0;
  }
  & p + p {
    margin-top: 10px;
  }
`

/** このサイトについて。文言は決めたもの。ケアガイドの資料を照らし合わせた日を入れる */
export const AboutPage = () => {
  const dictionary = useDictionary()
  const t = dictionary.about
  const checkedOn = dictionary.dates.date(CHECKED_ON)
  return (
    <>
      <PageHeader title={t.title} />
      <div class={stackClass}>
        {t.sections.map((section) => (
          <Card title={section.title}>
            <div class={bodyClass}>
              {[section.body(checkedOn)].flat().map((paragraph) => (
                <p>{paragraph}</p>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
