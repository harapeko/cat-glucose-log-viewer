import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { statsReadingsOf } from '../../shared/readings/kind'
import { average } from '../../shared/readings/query'
import type { Reading } from '../../shared/readings/types'
import { Stat } from '../../shared/ui/Stat'
import type { TimeInRange } from '../time-in-range/calcTimeInRange'

const rowClass = css`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 12px;
`

type Props = {
  /** 期間のすべての記録（自動記録とスキャン） */
  readings: readonly Reading[]
  timeInRange: TimeInRange
}

/**
 * 期間の要約（平均・範囲内の割合・最高・最低・件数）。
 * 平均と件数は15分ごとの自動記録から。最高と最低は、15分の間の値も見落とさないようスキャンも含む全部の記録から
 */
export const SummaryStats = ({ readings, timeInRange }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.dashboard.stats
  const unit = dictionary.glucoseUnit
  const stats = statsReadingsOf(readings)
  const values = readings.map((r) => r.value)
  const inRange = timeInRange.rows.find((row) => row.band === 'inRange')
  const empty = values.length === 0
  return (
    <div class={rowClass}>
      <Stat label={t.average} value={average(stats) ?? dictionary.noValue} unit={unit} />
      <Stat label={t.inRange} value={empty ? dictionary.noValue : (inRange?.percent ?? 0)} unit="%" />
      <Stat label={t.highest} value={empty ? dictionary.noValue : Math.max(...values)} unit={unit} />
      <Stat label={t.lowest} value={empty ? dictionary.noValue : Math.min(...values)} unit={unit} />
      <Stat label={t.count} value={stats.length} unit={t.countUnit} />
    </div>
  )
}
