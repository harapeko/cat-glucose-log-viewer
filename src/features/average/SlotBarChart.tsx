import { BAND_COLORS } from '../../shared/charts/bandColor'
import { ByWidth } from '../../shared/charts/ByWidth'
import { ChartSvg } from '../../shared/charts/ChartSvg'
import {
  ceilTo,
  type Frame,
  innerBox,
  linearScale,
  MINUTES_PER_DAY,
  NARROW_TICK_HOURS,
  NARROW_WIDTH,
  ticks,
} from '../../shared/charts/scale'
import { TimeAxis } from '../../shared/charts/TimeAxis'
import { ValueGrid } from '../../shared/charts/ValueGrid'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { bandOf } from '../../shared/readings/bands'
import { EmptyState } from '../../shared/ui/EmptyState'
import { SLOT_HOURS, type Slot } from './averageBySlot'

/** ダッシュボードの左の欄（画面の半分ほど）に置くので、座標の幅を狭めて、文字が小さくなりすぎないようにする */
const FRAME: Frame = { width: 560, height: 260, top: 26, right: 10, bottom: 30, left: 42 }
/** スマホの幅。右の余白は「24:00」の半分 */
const NARROW_FRAME: Frame = { width: NARROW_WIDTH, height: 240, top: 26, right: 18, bottom: 30, left: 34 }
const VALUE_STEP = 50
const MIN_Y_MAX = 200
const BAR_GAP = 8

type Filled = Slot & { average: number }
type Props = { slots: readonly Slot[] }

/** 時間帯ごとの平均値の棒グラフ。棒の色は平均値がどの範囲に入るかで決まる。 */
export const SlotBarChart = ({ slots }: Props) => {
  const filled = slots.filter((s): s is Filled => s.average !== null)
  return filled.length === 0 ? (
    <EmptyState>{useDictionary().daily.noRecordsPeriod}</EmptyState>
  ) : (
    <ByWidth
      wide={<ChartBody slots={slots} filled={filled} />}
      narrow={<ChartBody slots={slots} filled={filled} narrow />}
    />
  )
}

/** 記録が1件以上あるときのグラフ */
const ChartBody = ({ slots, filled, narrow = false }: Props & { filled: readonly Filled[]; narrow?: boolean }) => {
  const dictionary = useDictionary()
  const t = dictionary.dashboard
  const frame = narrow ? NARROW_FRAME : FRAME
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
      <TimeAxis x={x} y={y0} everyHours={narrow ? NARROW_TICK_HOURS : SLOT_HOURS} />
    </ChartSvg>
  )
}
