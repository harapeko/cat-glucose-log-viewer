import { css } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import type { Citation } from '../citations'
import type { Line } from '../model'
import { LineText } from './LineText'
import { mutedClass } from './styles'

const emergencyClass = css`
  margin: 0 0 24px;
  padding: 10px 14px;
  border: 2px solid var(--band-hypo);
  background: #fbeaec;
  font-weight: 700;
`

/** すべてのページの下に出す注意書き。一般的な情報を、それぞれの猫への指示として読ませない */
export const GeneralNotice = () => <p class={mutedClass}>{useDictionary().careGuide.generalNotice}</p>

/** 記録の見方の記事の先頭に出す、すぐに連絡する様子 */
export const SignsNotice = ({ line, citations }: { line: Line; citations: readonly Citation[] }) => (
  <p class={emergencyClass} role="note">
    <LineText line={line} citations={citations} />
  </p>
)

/** 緊急時のページの先頭に出す注意書き。受診を遅らせないための一文 */
export const EmergencyNotice = () => (
  <p class={emergencyClass} role="note">
    {useDictionary().careGuide.emergencyNotice}
  </p>
)
