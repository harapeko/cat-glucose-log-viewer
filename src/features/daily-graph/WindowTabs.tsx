import { useDictionary } from '../../shared/i18n/useDictionary'
import { LinkTabs } from '../../shared/ui/LinkTabs'
import { WINDOW_STARTS, type WindowStart } from './window'

type Props = { current: WindowStart; hrefFor: (start: WindowStart) => string }

/** 日内グラフの24時間を何時から始めるかのタブ */
export const WindowTabs = ({ current, hrefFor }: Props) => {
  const t = useDictionary().daily
  return (
    <LinkTabs label={t.windowStarts} options={WINDOW_STARTS} current={current} hrefFor={hrefFor} text={t.windowStart} />
  )
}
