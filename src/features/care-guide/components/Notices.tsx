import { css } from 'hono/css'
import { useDictionary } from '../../../shared/i18n/useDictionary'
import { mutedClass } from './styles'

const emergencyClass = css`
  margin: 0 0 14px;
  padding: 10px 14px;
  border: 2px solid var(--band-hypo);
  border-radius: var(--radius);
  background: #fbeaec;
  font-weight: 700;
`

/** すべてのページの下に出す注意書き。一般的な情報を、それぞれの猫への指示として読ませない */
export const GeneralNotice = () => <p class={mutedClass}>{useDictionary().careGuide.generalNotice}</p>

/** 緊急時のページの先頭に出す注意書き。受診を遅らせないための一文 */
export const EmergencyNotice = () => (
  <p class={emergencyClass} role="note">
    {useDictionary().careGuide.emergencyNotice}
  </p>
)
