import { useDictionary } from '../../shared/i18n/useDictionary'
import { LinkTabs } from '../../shared/ui/LinkTabs'

/** 日内グラフの見る範囲（1: 1日、2: 期間） */
export type DailyView = 1 | 2
const VIEWS = [1, 2] as const

type Props = { current: DailyView; hrefFor: (view: DailyView) => string }

/** 日内グラフの「1日」「期間」のタブ */
export const ViewTabs = ({ current, hrefFor }: Props) => {
  const t = useDictionary().daily
  return (
    <LinkTabs
      label={t.views}
      options={VIEWS}
      current={current}
      hrefFor={hrefFor}
      text={(v) => (v === 1 ? t.view.day : t.view.period)}
    />
  )
}
