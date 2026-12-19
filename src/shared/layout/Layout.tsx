import { css, cx, Style } from 'hono/css'
import { jsxRenderer } from 'hono/jsx-renderer'
import { ABOUT_PATH } from '../../features/about/links'
import type { Dictionary } from '../i18n/dictionary'
import { Head } from './Head'
import { Nav } from './Nav'
import { globalStyles } from './theme'

declare module 'hono' {
  interface ContextRenderer {
    (content: string | Promise<string>, props?: { title?: string }): Response | Promise<Response>
  }
}

const headerClass = css`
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
const markClass = css`
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: linear-gradient(135deg, var(--accent), var(--band-in-range));
`
const ownerClass = css`
  color: var(--muted);
  font-size: 14px;
`
const mainClass = css`
  max-width: 1040px;
  margin: 0 auto;
  padding: 8px 20px 24px;
  @media print {
    max-width: none;
    padding: 0;
  }
`
const footerClass = css`
  max-width: 1040px;
  margin: 0 auto;
  padding: 12px 20px 32px;
  border-top: 1px solid var(--line);
  color: var(--muted);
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
  const { lang, siteName, pageTitle, brand, ownerRecords, footer, about }: Dictionary = c.var.dictionary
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
              <span class={markClass} aria-hidden="true" />
              {brand}
            </a>
            {records.kind === 'ok' && <span class={ownerClass}>{ownerRecords(records.owner)}</span>}
          </div>
          <div class="no-print">
            <Nav currentPath={c.req.path} />
          </div>
        </header>
        <main class={mainClass}>{children}</main>
        <footer class={footerClass}>
          <p>{footer}</p>
          <p class="no-print">
            <a href={ABOUT_PATH}>{about.link}</a>
          </p>
        </footer>
      </body>
    </html>
  )
})
