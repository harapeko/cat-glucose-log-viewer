import { css, cx } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { primaryButtonClass } from '../../shared/ui/buttons'
import { DEMO_PATH } from './paths'

const formClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
`

/** CSV がなくても画面を試せるように、作り物の記録を出すボタン */
export const DemoButton = () => {
  const t = useDictionary().demo
  return (
    <form method="post" action={DEMO_PATH} class={cx(formClass, 'no-print')}>
      <button type="submit" class={primaryButtonClass}>
        {t.button}
      </button>
      <span>{t.lead}</span>
    </form>
  )
}
