import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'

const headerClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 16px;
`
const titleClass = css`
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
  @media print {
    font-size: 18px;
  }
`
const subtitleClass = css`
  margin: 2px 0 0;
  color: var(--muted);
`
const actionsClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`

type Props = { title: string; subtitle?: Child; children?: Child }

/** ページ見出し。右側にタブなどの操作を置く（印刷しない） */
export const PageHeader = ({ title, subtitle, children }: Props) => (
  <header class={headerClass}>
    <div>
      <h1 class={titleClass} aria-describedby={subtitle ? 'page-subtitle' : undefined}>
        {title}
      </h1>
      {subtitle && (
        <p id="page-subtitle" class={subtitleClass}>
          {subtitle}
        </p>
      )}
    </div>
    {children && <div class={cx(actionsClass, 'no-print')}>{children}</div>}
  </header>
)
