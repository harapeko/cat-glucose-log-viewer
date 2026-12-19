import { css, cx, Style } from 'hono/css'
import { jsxRenderer } from 'hono/jsx-renderer'
import { ABOUT_PATH } from '../../features/about/links'
import { DemoNotice } from '../../features/demo/DemoNotice'
import { PeekingCats } from '../cats/Banners'
import { FaceIcon } from '../cats/Pictures'
import type { Dictionary } from '../i18n/dictionary'
import { Head } from './Head'
import { Nav } from './Nav'
import { BRAND_CAT, isEmergency, showsRecords } from './navItems'
import { globalStyles } from './theme'

declare module 'hono' {
  interface ContextRenderer {
    (content: string | Promise<string>, props?: { title?: string }): Response | Promise<Response>
  }
}

const headerClass = css`
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  max-width: 1040px;
  margin: 0 auto;
  padding: 16px 20px 8px;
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
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 0.02em;
  color: var(--ink);
  text-decoration: none;
`
const ownerClass = css`
  color: var(--muted);
  font-size: 14px;
`
// 短いページでも、板を画面のいちばん下に置く
const mainClass = css`
  flex: 1;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 8px 20px 24px;
  @media print {
    max-width: none;
    padding: 0;
  }
`
const peekClass = css`
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 8px 20px 0;
`
// 上のふちは、猫が手をかける所
const floorClass = css`
  border-top: 3px solid var(--wood-edge);
  background: var(--wood);
  @media print {
    border-top: 1px solid var(--line);
    background: none;
  }
`
const footerClass = css`
  max-width: 1040px;
  margin: 0 auto;
  padding: 14px 20px 32px;
  color: var(--ink);
  font-size: 12px;
  & p {
    margin: 0;
  }
  & p + p {
    margin-top: 6px;
  }
  @media print {
    max-width: none;
    padding: 8px 0 0;
  }
`

/**
 * 全ページ共通の外枠。各ルートでは c.render(<Page />, { title }) と書く（title はページの名前。トップでは書かない）。
 * 生成者の名前と、いちばん下の文は印刷にも出す（ナビは出さない）。
 * CSS は hono/css が <style> に集めて書き、CSP で許すためにレスポンスごとの nonce を付ける
 */
export const layout = jsxRenderer(({ children, title }, c) => {
  const { lang, siteName, pageTitle, brand, ownerRecords, demo, footer, about }: Dictionary = c.var.dictionary
  const records = c.var.records
  return (
    <html lang={lang}>
      <Head title={title ? pageTitle(title, siteName) : siteName}>
        <Style nonce={c.var.nonce} />
      </Head>
      <body class={globalStyles}>
        <header class={headerClass}>
          <div class={brandClass}>
            <a href="/" class={cx(brandLinkClass, 'no-print')}>
              <FaceIcon cat={BRAND_CAT} scale={2} />
              {brand}
            </a>
            {records.kind === 'ok' && (
              <span class={ownerClass}>{records.demo ? demo.badge : ownerRecords(records.owner)}</span>
            )}
          </div>
          <div class="no-print">
            <Nav currentPath={c.req.path} />
          </div>
        </header>
        <main class={mainClass}>
          {records.kind === 'ok' && records.demo && showsRecords(c.req.path) && <DemoNotice />}
          {children}
        </main>
        {!isEmergency(c.req.path) && (
          <div class={cx(peekClass, 'no-print')}>
            <PeekingCats />
          </div>
        )}
        <div class={floorClass}>
          <footer class={footerClass}>
            <p>{footer}</p>
            <p class="no-print">
              <a href={ABOUT_PATH}>{about.link}</a>
            </p>
          </footer>
        </div>
      </body>
    </html>
  )
})
