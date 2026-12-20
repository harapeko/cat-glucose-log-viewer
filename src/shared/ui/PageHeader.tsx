import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { useRequestContext } from 'hono/jsx-renderer'
import { FaceIcon } from '../cats/Pictures'
import { catOf, isEmergency } from '../layout/navItems'

const headerClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0 24px;
  @media print {
    margin: 8px 0;
  }
`
const headingClass = css`
  display: flex;
  align-items: center;
  gap: 12px;
`
const titleClass = css`
  margin: 0;
  font-family: var(--title-font);
  font-size: 26px;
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

/** ページ見出し。左にそのページの猫、右側にタブなどの操作を置く（どちらも印刷しない） */
export const PageHeader = ({ title, subtitle, children }: Props) => {
  const { path } = useRequestContext().req
  return (
    <header class={headerClass}>
      <div class={headingClass}>
        {!isEmergency(path) && <FaceIcon cat={catOf(path)} scale={3} />}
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
      </div>
      {children && <div class={cx(actionsClass, 'no-print')}>{children}</div>}
    </header>
  )
}
