import { css, cx } from 'hono/css'
import { MAX_GAP_MINUTES } from '../../shared/charts/segments'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { HYPO_THRESHOLD, IDEAL_NADIR, TARGET_RANGE } from '../../shared/readings/bands'
import { isAuto } from '../../shared/readings/kind'
import type { Note, Reading } from '../../shared/readings/types'
import { Card } from '../../shared/ui/Card'
import { DateNav } from '../../shared/ui/DateNav'
import { PageHeader } from '../../shared/ui/PageHeader'
import { DailyChart } from './DailyChart'
import { type DailyView, ViewTabs } from './ViewTabs'
import { windowLabel } from './label'
import type { DayWindow, WindowStart } from './window'
import { WindowTabs } from './WindowTabs'

const legendClass = css`
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
`
const swatchClass = css`
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 6px;
  vertical-align: -1px;
  border-radius: 3px;
  border: 1px solid var(--band-in-range);
`
// 色はクラスで付ける（style 属性は CSP で止まる）
const targetSwatchClass = css`
  background: var(--target-fill);
`
const idealSwatchClass = css`
  background: var(--ideal-fill);
`
const hypoLineClass = css`
  display: inline-block;
  width: 18px;
  margin-right: 6px;
  vertical-align: 3px;
  border-top: 2px dashed var(--band-hypo);
`
const MINUTES_PER_HOUR = 60

type Props = {
  /** 表示する24時間（日付と、何時から始めるか） */
  span: DayWindow
  /** その24時間の記録（時間の順） */
  readings: readonly Reading[]
  /** 同じ範囲の値のない記録 */
  notes: readonly Note[]
  prevHref: string
  nextHref: string
  hrefForStart: (start: WindowStart) => string
  /** 「1日」「期間」のタブのリンク先 */
  hrefForView: (view: DailyView) => string
  /** 日付を選ぶフォームで引き継ぐクエリ（「18時から」） */
  keep: Record<string, string>
}

export const DailyGraphPage = ({
  span,
  readings,
  notes,
  prevHref,
  nextHref,
  hrefForStart,
  hrefForView,
  keep,
}: Props) => {
  const dictionary = useDictionary()
  const { daily: t, range } = dictionary
  return (
    <>
      <PageHeader title={t.title} subtitle={windowLabel(span, dictionary)}>
        <ViewTabs current={1} hrefFor={hrefForView} />
        <WindowTabs current={span.start} hrefFor={hrefForStart} />
        <DateNav action="/daily" date={span.date} prevHref={prevHref} nextHref={nextHref} keep={keep} />
      </PageHeader>
      <Card note={t.autoCount(readings.filter(isAuto).length)}>
        <DailyChart readings={readings} size="large" span={span} notes={notes} />
        <p class={legendClass}>
          <span>
            <span class={cx(swatchClass, targetSwatchClass)} />
            {t.legend.target} {range.between(TARGET_RANGE.low, TARGET_RANGE.high)}
          </span>
          <span>
            <span class={cx(swatchClass, idealSwatchClass)} />
            {t.legend.ideal} {range.between(IDEAL_NADIR.low, IDEAL_NADIR.high)}
          </span>
          <span>
            <span class={hypoLineClass} />
            {t.legend.hypo} {range.below(HYPO_THRESHOLD)}
          </span>
          <span>{t.legend.source(dictionary.glucoseUnit, dictionary.guidelineSource)}</span>
        </p>
        <p class={legendClass}>{t.explanation(MAX_GAP_MINUTES / MINUTES_PER_HOUR)}</p>
        <p class={cx(legendClass, 'no-print')}>{t.windowHint}</p>
      </Card>
    </>
  )
}
