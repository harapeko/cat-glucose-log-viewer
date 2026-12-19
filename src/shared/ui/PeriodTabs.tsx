import { useDictionary } from '../i18n/useDictionary'
import { PERIOD_OPTIONS, type PeriodDays } from '../readings/period'
import { LinkTabs } from './LinkTabs'
import { type StartDate, StartDateForm } from './StartDateForm'

type Props = {
  current: PeriodDays | undefined
  hrefFor: (days: PeriodDays) => string
  /** 「いつから」の欄 */
  startDate: StartDate
}

/** 日数のタブと、「いつから」の欄 */
export const PeriodTabs = ({ current, hrefFor, startDate }: Props) => {
  const t = useDictionary().period
  return (
    <>
      <LinkTabs label={t.tabs} options={PERIOD_OPTIONS} current={current} hrefFor={hrefFor} text={t.days} />
      <StartDateForm {...startDate} />
    </>
  )
}
