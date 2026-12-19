import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import { CatBanner } from '../cats/Banners'
import { Scene } from '../cats/Pictures'
import { Card } from './Card'

const messageClass = css`
  & p {
    margin: 0;
  }
  & p + p {
    margin-top: 10px;
  }
`
const missingClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
`

/** 記録がないときのトップ */
export const WelcomePage = ({ children }: { children: Child }) => (
  <>
    <CatBanner />
    <Card>
      <div class={messageClass}>{children}</div>
    </Card>
  </>
)

/** ないページ */
export const MissingPage = ({ children }: { children: Child }) => (
  <Card>
    <div class={missingClass}>
      <Scene name="lost" />
      <div class={messageClass}>{children}</div>
    </div>
  </Card>
)
