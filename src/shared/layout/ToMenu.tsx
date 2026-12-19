import { css, cx } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'

const toMenuClass = css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  padding: 8px 16px;
  border: 1px solid var(--accent);
  border-radius: 999px;
  background: var(--surface);
  color: var(--accent);
  font: inherit;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(31, 42, 48, 0.2);
  cursor: pointer;
`

/** 長いページの下のほうでだけ出すボタン。出し入れと押したときの動きは src/page/toMenu.ts */
export const ToMenu = () => (
  <button type="button" class={cx(toMenuClass, 'no-print')} data-to-menu hidden>
    <span aria-hidden="true">↑ </span>
    {useDictionary().nav.backToMenu}
  </button>
)
