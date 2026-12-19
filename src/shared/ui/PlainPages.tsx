import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import { Scene } from '../cats/Pictures'
import { Card } from './Card'

const messageClass = css`
  display: grid;
  gap: 12px;
  & p {
    margin: 0;
  }
`
const missingClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
`

/** ないページ */
export const MissingPage = ({ children }: { children: Child }) => (
  <Card>
    <div class={missingClass}>
      <Scene name="lost" />
      <div class={messageClass}>{children}</div>
    </div>
  </Card>
)
