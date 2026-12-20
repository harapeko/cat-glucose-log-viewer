import { css } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'
import { dateInputClass, smallButtonClass } from './buttons'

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
const formClass = css`
  display: inline-flex;
  gap: 6px;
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
      <a href={prevHref} class={smallButtonClass} aria-label={t.prevDay}>
        {t.prevDayLink}
      </a>
      <form action={action} method="get" class={formClass}>
        {Object.entries(keep).map(([name, value]) => (
          <input type="hidden" name={name} value={value} />
        ))}
        <input type="date" name="date" value={date} class={dateInputClass} aria-label={t.pickDate} />
        <button type="submit" class={smallButtonClass}>
          {dictionary.show}
        </button>
      </form>
      <a href={nextHref} class={smallButtonClass} aria-label={t.nextDay}>
        {t.nextDayLink}
      </a>
    </div>
  )
}
