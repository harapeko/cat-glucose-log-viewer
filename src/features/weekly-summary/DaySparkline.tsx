import { ChartSvg } from '../../shared/charts/ChartSvg'
import { GuideBands } from '../../shared/charts/GuideBands'
import { type Frame, innerBox, linearScale, MINUTES_PER_DAY } from '../../shared/charts/scale'
import { MAX_GAP_MINUTES, splitByGap } from '../../shared/charts/segments'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { toMinutes } from '../../shared/readings/date'
import type { DayRow } from './weeklySummary'

// 上の余白に、食事とインスリンの時刻の印を置く
const FRAME: Frame = { width: 320, height: 60, top: 12, right: 2, bottom: 2, left: 2 }
const HOUR_LINES = [6, 12, 18] as const
const MARKS = [
  { key: 'mealTimes', color: 'var(--band-low)', label: 'meal' },
  { key: 'insulinTimes', color: 'var(--accent)', label: 'insulin' },
] as const

type Props = { day: DayRow; yMax: number }

/** 1日の小さなグラフ（0時〜24時）。縦軸の上限は、一覧のすべての行でそろえる */
export const DaySparkline = ({ day, yMax }: Props) => {
  const dictionary = useDictionary()
  const { x0, x1, y0, y1 } = innerBox(FRAME)
  const x = linearScale(0, MINUTES_PER_DAY, x0, x1)
  const y = linearScale(0, yMax, y0, y1)
  const at = (time: string, value: number) => `${x(toMinutes(time))},${y(value)}`

  return (
    <ChartSvg frame={FRAME} label={dictionary.summary.sparkline(day.date)}>
      <GuideBands y={y} x0={x0} x1={x1} label={false} />
      {HOUR_LINES.map((h) => (
        <line x1={x(h * 60)} x2={x(h * 60)} y1={y0} y2={y1} stroke="var(--grid)" stroke-width="1" />
      ))}
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill="none" stroke="var(--line)" stroke-width="1" />
      {splitByGap(day.line, MAX_GAP_MINUTES).map((segment) => (
        <polyline
          points={segment.map((r) => at(r.time, r.value)).join(' ')}
          fill="none"
          stroke="var(--ink)"
          stroke-width="1.5"
          stroke-linejoin="round"
        />
      ))}
      {MARKS.map((mark) =>
        day[mark.key].map((time) => (
          <circle cx={x(toMinutes(time))} cy={FRAME.top / 2} r="3" fill={mark.color} fill-opacity="0.7">
            <title>{`${time}  ${dictionary.pattern[mark.label]}`}</title>
          </circle>
        )),
      )}
    </ChartSvg>
  )
}
