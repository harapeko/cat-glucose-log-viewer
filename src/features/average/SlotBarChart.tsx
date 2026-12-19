import { BAND_COLORS } from '../../shared/charts/bandColor'
import { ChartSvg } from '../../shared/charts/ChartSvg'
import { ceilTo, type Frame, innerBox, linearScale, MINUTES_PER_DAY, ticks } from '../../shared/charts/scale'
import { TimeAxis } from '../../shared/charts/TimeAxis'
import { ValueGrid } from '../../shared/charts/ValueGrid'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { bandOf } from '../../shared/readings/bands'
import { EmptyState } from '../../shared/ui/EmptyState'
import { SLOT_HOURS, type Slot } from './averageBySlot'

const FRAME: Frame = { width: 760, height: 300, top: 28, right: 14, bottom: 30, left: 46 }
/** 半分の幅に置くとき用。座標の幅を狭めて、文字が小さくなりすぎないようにする */
const COMPACT_FRAME: Frame = { width: 560, height: 260, top: 26, right: 10, bottom: 30, left: 42 }
const VALUE_STEP = 50
const MIN_Y_MAX = 200
const BAR_GAP = 8

/** 時間帯ごとの平均値の棒グラフ。棒の色は平均値がどの範囲に入るかで決まる。 */
type Props = { slots: readonly Slot[]; compact?: boolean }

export const SlotBarChart = ({ slots, compact = false }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.dashboard
  const filled = slots.filter((s): s is Slot & { average: number } => s.average !== null)
  if (filled.length === 0) return <EmptyState>{dictionary.daily.noRecordsPeriod}</EmptyState>

  const frame = compact ? COMPACT_FRAME : FRAME
  const { x0, x1, y0, y1 } = innerBox(frame)
  const yMax = Math.max(MIN_Y_MAX, ceilTo(Math.max(...filled.map((s) => s.average)), VALUE_STEP))
  const x = linearScale(0, MINUTES_PER_DAY, x0, x1)
  const y = linearScale(0, yMax, y0, y1)
  const slotWidth = x(SLOT_HOURS * 60) - x(0)

  return (
    <ChartSvg frame={frame} label={t.slotChart}>
      <ValueGrid values={ticks(VALUE_STEP, yMax, VALUE_STEP)} y={y} x0={x0} x1={x1} unit={dictionary.glucoseUnit} />
      {slots.slice(1).map((s) => (
        <line
          x1={x(s.startHour * 60)}
          x2={x(s.startHour * 60)}
          y1={y0}
          y2={y1}
          stroke="var(--line)"
          stroke-dasharray="4 4"
        />
      ))}
      {filled.map((s) => {
        const left = x(s.startHour * 60) + BAR_GAP / 2
        return (
          <g>
            <rect
              x={left}
              y={y(s.average)}
              width={slotWidth - BAR_GAP}
              height={y0 - y(s.average)}
              rx="3"
              fill={BAND_COLORS[bandOf(s.average)]}
            >
              <title>
                {t.slotBar({
                  startHour: s.startHour,
                  hours: SLOT_HOURS,
                  average: s.average,
                  unit: dictionary.glucoseUnit,
                  count: s.count,
                })}
              </title>
            </rect>
            <text
              x={left + (slotWidth - BAR_GAP) / 2}
              y={y(s.average) - 8}
              text-anchor="middle"
              font-size="13"
              font-weight="700"
              fill="var(--ink)"
            >
              {s.average}
            </text>
          </g>
        )
      })}
      <TimeAxis x={x} y={y0} everyHours={SLOT_HOURS} />
    </ChartSvg>
  )
}
