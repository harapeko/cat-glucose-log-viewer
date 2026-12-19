import { css } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'

const textClass = css`
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 13px;
`

type Props = { days: number; daysWithData: number; count: number }

/** 期間中に記録がどれだけあるかの注記 */
export const Availability = ({ days, daysWithData, count }: Props) => (
  <p class={textClass}>{useDictionary().availability(days, daysWithData, count)}</p>
)
