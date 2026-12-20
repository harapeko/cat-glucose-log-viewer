import { css, cx } from 'hono/css'
import { CatBanner } from '../cats/Banners'
import { HeaderScene } from '../cats/HeaderScene'
import { FaceIcon } from '../cats/Pictures'
import { useDictionary } from '../i18n/useDictionary'
import type { Records } from '../store/records'
import { Nav } from './Nav'
import { BRAND_CAT, catOf, isEmergency } from './navItems'

// ページの上は空。下に地面を敷き、本文は白い紙に置く
const skyClass = css`
  background: var(--sky);
  @media print {
    background: none;
  }
`
const headerClass = css`
  position: relative;
  width: 100%;
  display: grid;
  gap: 10px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 16px 20px 14px;
  @media print {
    max-width: none;
    padding: 0 0 8px;
  }
`
const brandClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
`
const brandLinkClass = css`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--title-font);
  font-weight: 700;
  font-size: 20px;
  color: var(--ink);
  text-decoration: none;
`
const ownerClass = css`
  color: var(--muted);
  font-size: 14px;
`
const groundClass = css`
  height: 20px;
  background: var(--ground);
`

type Props = { path: string; records: Records }

/** 誰の記録か。DEMO の間は、作り物であることを書く */
const Owner = ({ records }: { records: Records }) => {
  const { demo, ownerRecords } = useDictionary()
  if (records.kind !== 'ok') return null
  return <span class={ownerClass}>{records.demo ? demo.badge : ownerRecords(records.owner)}</span>
}

/** ページの上。サイトの名前・誰の記録か・ナビを空の中に置き、その下に地面を敷く。記録がないときのトップでは、地面を猫のいる野原に広げる */
export const SiteHeader = ({ path, records }: Props) => {
  const welcome = path === '/' && records.kind !== 'ok'
  return (
    <header class={skyClass}>
      <div class={headerClass}>
        <div class={brandClass}>
          <a href="/" class={cx(brandLinkClass, 'no-print')}>
            <FaceIcon cat={BRAND_CAT} scale={2} />
            {useDictionary().brand}
          </a>
          <Owner records={records} />
        </div>
        <div class="no-print">
          <Nav currentPath={path} />
        </div>
        {!welcome && !isEmergency(path) && <HeaderScene cat={catOf(path)} />}
      </div>
      {welcome ? <CatBanner /> : <div class={cx(groundClass, 'no-print')} />}
    </header>
  )
}
