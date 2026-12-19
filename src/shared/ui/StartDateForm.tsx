import { css } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'

const formClass = css`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
`
const labelClass = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 14px;
  white-space: nowrap;
`
const inputClass = css`
  padding: 3px 6px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--ink);
  font: inherit;
  font-size: 14px;
`
const buttonClass = css`
  padding: 3px 10px;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--surface);
  color: var(--accent);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
`

/** 「いつから」の欄の中身 */
export type StartDate = {
  /** フォームの送信先（今のページのパス） */
  action: string
  /** 今の期間の初日 */
  value: string
  /** 記録の最初の日 */
  min: string
  /** 今の期間の最終日 */
  max: string
  /** 日付を選んだときにも引き継ぐクエリ（例: { view: 'period' }） */
  keep: Record<string, string>
}

/**
 * 期間の初日（いつから）を選んで表示するフォーム。?start= で開き直す。
 * 日付を選んだらボタンで表示を切り替える
 */
export const StartDateForm = ({ action, value, min, max, keep }: StartDate) => {
  const dictionary = useDictionary()
  return (
    <form action={action} method="get" class={formClass}>
      {Object.entries(keep).map(([name, v]) => (
        <input type="hidden" name={name} value={v} />
      ))}
      <label class={labelClass}>
        {dictionary.period.since}
        <input type="date" name="start" value={value} min={min} max={max} class={inputClass} />
      </label>
      <button type="submit" class={buttonClass}>
        {dictionary.show}
      </button>
    </form>
  )
}
