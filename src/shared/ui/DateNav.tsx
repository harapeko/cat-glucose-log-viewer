import { css } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'

const navClass = css`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  flex-wrap: wrap;
  /* 日付欄と3つの操作が並ぶように余白を詰め、380px 未満では操作順に縦に置く */
  @media (max-width: 440px) {
    & > a,
    & button {
      padding-inline: 5px;
    }
  }
  @media (max-width: 379px) {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
    & input {
      flex: 1;
      min-width: 0;
    }
  }
`
const stepClass = css`
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  text-decoration: none;
  font-size: 14px;
  &:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
`
const formClass = css`
  display: inline-flex;
  gap: 4px;
`
const inputClass = css`
  padding: 3px 6px;
  border: 1px solid var(--line);
  border-radius: 8px;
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

type Props = {
  /** フォームの送信先（例: /daily） */
  action: string
  date: string
  prevHref: string
  nextHref: string
  /** 日付を選んだときにも引き継ぐクエリ（例: { from: '18' }） */
  keep?: Record<string, string>
}

/**
 * 前の日・次の日への移動と、日付を選んで表示するフォーム。
 * 日付を選んだらボタンで表示を切り替える
 */
export const DateNav = ({ action, date, prevHref, nextHref, keep = {} }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.daily
  return (
    <div class={navClass}>
      <a href={prevHref} class={stepClass} aria-label={t.prevDay}>
        {t.prevDayLink}
      </a>
      <form action={action} method="get" class={formClass}>
        {Object.entries(keep).map(([name, value]) => (
          <input type="hidden" name={name} value={value} />
        ))}
        <input type="date" name="date" value={date} class={inputClass} aria-label={t.pickDate} />
        <button type="submit" class={buttonClass}>
          {dictionary.show}
        </button>
      </form>
      <a href={nextHref} class={stepClass} aria-label={t.nextDay}>
        {t.nextDayLink}
      </a>
    </div>
  )
}
