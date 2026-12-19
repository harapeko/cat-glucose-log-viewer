import { css, cx } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { primaryButtonClass, secondaryButtonClass } from '../../shared/ui/buttons'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { CANCEL_PATH, CONFIRM_PATH } from './paths'
import type { ReplaceCheck } from './replace'

const listClass = css`
  margin: 8px 0 16px;
  padding-left: 1.4em;
`
const actionsClass = css`
  display: flex;
  gap: 12px;
`

/**
 * 置き換える前の確認。選んだ CSV は確認を待つ置き場所に残してあり、「置き換える」で今の記録と入れ替える。
 * どちらのフォームもタブの中で処理する
 */
export const ConfirmReplacePage = ({ checks }: { checks: readonly ReplaceCheck[] }) => {
  const t = useDictionary().importCsv
  return (
    <>
      <PageHeader title={t.confirmTitle} />
      <Card>
        <p>{t.confirmLead}</p>
        <ul class={cx(listClass, 'no-print')}>
          {checks.map((check) => (
            <li>
              {check.kind === 'owner'
                ? t.differentOwner(check.before, check.after)
                : t.older(check.before, check.after)}
            </li>
          ))}
        </ul>
        <div class={cx(actionsClass, 'no-print')}>
          <form method="post" action={CONFIRM_PATH}>
            <button type="submit" class={primaryButtonClass}>
              {t.replace}
            </button>
          </form>
          <form method="post" action={CANCEL_PATH}>
            <button type="submit" class={secondaryButtonClass}>
              {t.cancel}
            </button>
          </form>
        </div>
      </Card>
    </>
  )
}
