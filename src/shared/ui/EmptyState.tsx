import { css } from 'hono/css'
import type { Child } from 'hono/jsx'

const emptyClass = css`
  padding: 32px 12px;
  color: var(--muted);
  text-align: center;
`

export const EmptyState = ({ children }: { children: Child }) => <p class={emptyClass}>{children}</p>
