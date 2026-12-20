import { css, cx } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'
import { smallButtonClass } from '../ui/buttons'

const placeClass = css`
  position: fixed;
  right: 16px;
  bottom: 16px;
  &[hidden] {
    display: none;
  }
`

/** 長いページの下のほうでだけ出すボタン。出し入れと押したときの動きは src/page/toMenu.ts */
export const ToMenu = () => (
  <button type="button" class={cx(smallButtonClass, placeClass, 'no-print')} data-to-menu hidden>
    <span aria-hidden="true">↑ </span>
    {useDictionary().nav.backToMenu}
  </button>
)
