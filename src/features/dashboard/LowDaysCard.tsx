import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { TARGET_RANGE } from '../../shared/readings/bands'
import { isAuto } from '../../shared/readings/kind'
import { Card } from '../../shared/ui/Card'
import { LowValue } from '../../shared/ui/LowValue'
import { requireLink } from '../care-guide/navigation'
import type { LowDay } from './lowDays'

const tableClass = css`
  width: 100%;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  & th,
  & td {
    padding: 4px 6px;
    border-bottom: 1px solid var(--line);
    text-align: left;
    white-space: nowrap;
  }
  & th {
    color: var(--muted);
    font-size: 12px;
    font-weight: 400;
  }
  & td.value {
    text-align: right;
  }
`
const emptyClass = css`
  margin: 0;
  color: var(--muted);
  font-size: 14px;
`
const noteClass = css`
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 12px;
`
/** ケアガイドの低血糖のページ（slug は変えない） */
const HYPOGLYCEMIA = 'daily/emergency/hypoglycemia'

type Props = {
  days: readonly LowDay[]
  /** 期間に記録が1件でもあるか */
  hasRecords: boolean
}

/** 表の中身。記録がない期間・80 未満の日がない期間は、そう書く */
const LowDaysBody = ({ days, hasRecords }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.dashboard
  if (!hasRecords) return <p class={emptyClass}>{dictionary.daily.noRecordsPeriod}</p>
  if (days.length === 0) return <p class={emptyClass}>{t.noLow(TARGET_RANGE.low)}</p>
  return (
    <table class={tableClass} aria-label={t.lowTitle}>
      <thead>
        <tr>
          <th scope="col">{t.lowHead.day}</th>
          <th scope="col" class="value">
            {t.lowHead.lowest}
          </th>
          <th scope="col">{t.lowHead.time}</th>
        </tr>
      </thead>
      <tbody>
        {days.map(({ date, reading }) => (
          <tr>
            <td>
              <a href={`/daily?date=${date}`}>{dictionary.dates.dayWithoutYear(date)}</a>
            </td>
            <td class="value">
              <LowValue value={reading.value} />
            </td>
            <td>
              {reading.time}
              {isAuto(reading) ? '' : t.scan}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * 低かった日。最低値が変動範囲の目安の下限未満だった日を古い順に並べ、日付からその日の日内グラフを開ける。
 * 目立つ知らせや指示は出さず、ケアガイドの低血糖のページへのリンクだけを置く
 */
export const LowDaysCard = ({ days, hasRecords }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.dashboard
  const care = requireLink(HYPOGLYCEMIA)
  return (
    <Card title={t.lowTitle} note={t.lowNote(TARGET_RANGE.low)}>
      <LowDaysBody days={days} hasRecords={hasRecords} />
      <p class={noteClass}>{t.lowFootnote(TARGET_RANGE.low, dictionary.guidelineSource)}</p>
      <p class={noteClass}>
        <a href={care.href}>{t.careLink(care.title)}</a>
      </p>
    </Card>
  )
}
