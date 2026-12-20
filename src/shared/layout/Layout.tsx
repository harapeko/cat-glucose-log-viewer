import { css, cx, Style } from 'hono/css'
import { jsxRenderer } from 'hono/jsx-renderer'
import { ABOUT_PATH } from '../../features/about/links'
import { DemoNotice } from '../../features/demo/DemoNotice'
import { PeekingCats } from '../cats/Banners'
import type { Dictionary } from '../i18n/dictionary'
import { Head } from './Head'
import { isEmergency, showsRecords } from './navItems'
import { SiteHeader } from './SiteHeader'
import { globalStyles } from './theme'
import { ToMenu } from './ToMenu'

declare module 'hono' {
  interface ContextRenderer {
    (content: string | Promise<string>, props?: { title?: string }): Response | Promise<Response>
  }
}

// 短いページでも、下の地面を画面のいちばん下に置く
const mainClass = css`
  flex: 1;
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 16px 20px 32px;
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
  background: var(--ground);
  @media print {
    border-top: 1px solid var(--line);
    background: none;
  }
`
const footerClass = css`
  max-width: 1040px;
  margin: 0 auto;
  padding: 20px 20px 32px;
  color: var(--ink);
  font-size: 13px;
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
  const { lang, siteName, pageTitle, footer, about }: Dictionary = c.var.dictionary
  const records = c.var.records
  return (
    <html lang={lang}>
      <Head title={title ? pageTitle(title, siteName) : siteName}>
        <Style nonce={c.var.nonce} />
      </Head>
      <body class={globalStyles}>
        <SiteHeader path={c.req.path} records={records} />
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
        <ToMenu />
      </body>
    </html>
  )
})
