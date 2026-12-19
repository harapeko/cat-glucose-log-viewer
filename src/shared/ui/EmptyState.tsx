import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import { Scene } from '../cats/Pictures'

const emptyClass = css`
  padding: 24px 12px;
  color: var(--muted);
  text-align: center;
`

/** 出す記録がないときの文と、ひと休みしている猫 */
export const EmptyState = ({ children }: { children: Child }) => (
  <div class={emptyClass}>
    <Scene name="rest" />
    <p>{children}</p>
  </div>
)
