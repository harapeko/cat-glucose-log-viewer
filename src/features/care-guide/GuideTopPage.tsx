import { css, cx } from 'hono/css'
import { CARE_GUIDE } from '../../content/care-guide'
import { Scene } from '../../shared/cats/Pictures'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { GeneralNotice } from './components/Notices'
import { listClass, mutedClass, paragraphClass, stackClass } from './components/styles'
import { categoryHref, emergencyArticles, topicHref } from './navigation'

const emergencyClass = css`
  padding: 14px 18px;
  border: 2px solid var(--band-hypo);
  background: #fbeaec;
  & h2 {
    margin: 0 0 6px;
    font-family: var(--title-font);
    font-size: 18px;
    color: #8f2233;
  }
`
const emergencyLinksClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
  & a {
    display: inline-block;
    padding: 6px 14px;
    background: var(--band-hypo);
    color: #fff;
    font-weight: 700;
    text-decoration: none;
  }
`
const gridClass = css`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 28px;
`
const categoryTitleClass = css`
  margin: 10px 0 4px;
  font-family: var(--title-font);
  font-size: 18px;
`
const summaryClass = css`
  margin-bottom: 10px;
`

const EmergencyBox = () => {
  const t = useDictionary().careGuide
  return (
    <section class={emergencyClass} aria-labelledby="emergency-title">
      <h2 id="emergency-title">{t.emergencyTitle}</h2>
      <p class={paragraphClass}>{t.emergencyLead}</p>
      <ul class={emergencyLinksClass}>
        {emergencyArticles().map((link) => (
          <li>
            <a href={link.href}>{link.title}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** ケアガイドのトップ。緊急時の入口を一番上に置き、その下に3つのカテゴリを並べる */
export const GuideTopPage = () => {
  const t = useDictionary().careGuide
  return (
    <>
      <PageHeader title={t.title} subtitle={t.subtitle} />
      <div class={stackClass}>
        <EmergencyBox />
        <div class={gridClass}>
          {CARE_GUIDE.map((category) => (
            <Card>
              <Scene name={category.id} wide />
              <h2 class={categoryTitleClass}>
                <a href={categoryHref(category)}>{category.title}</a>
              </h2>
              <p class={cx(mutedClass, summaryClass)}>{category.summary}</p>
              <ul class={listClass}>
                {category.topics.map((topic) => (
                  <li>
                    <a href={topicHref(category, topic)}>{topic.title}</a>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
        <GeneralNotice />
      </div>
    </>
  )
}
