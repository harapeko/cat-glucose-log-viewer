import { BAND_COLORS } from '../../shared/charts/bandColor'
import { ByWidth } from '../../shared/charts/ByWidth'
import { ChartSvg } from '../../shared/charts/ChartSvg'
import { GUIDE_LABEL_MARGIN, GuideBands } from '../../shared/charts/GuideBands'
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
import { MAX_GAP_MINUTES, splitByGap } from '../../shared/charts/segments'
import { TimeAxis } from '../../shared/charts/TimeAxis'
import { ValueGrid } from '../../shared/charts/ValueGrid'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { bandOf } from '../../shared/readings/bands'
import { addDays } from '../../shared/readings/date'
import { isAuto } from '../../shared/readings/kind'
import type { Note, Reading } from '../../shared/readings/types'
import { EmptyState } from '../../shared/ui/EmptyState'
import { timeInWindow } from './label'
import { MidnightMarker } from './MidnightMarker'
import { NoteMarks } from './NoteMarks'
import { ReadingLine } from './ReadingLine'
import { type DayWindow, midnightIn, offsetInWindow } from './window'

// 幅は同じで、高さだけを変える（文字の大きさは変わらない）
const FRAMES = {
  standard: { width: 760, height: 330, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 30, left: 46 },
  large: { width: 760, height: 460, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 30, left: 46 },
} as const satisfies Record<string, Frame>
type Size = keyof typeof FRAMES
// スマホの幅。左の余白は3けたの目盛りが入る分だけにする
const NARROW_FRAMES: Record<Size, Frame> = {
  standard: { width: NARROW_WIDTH, height: 270, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 30, left: 34 },
  large: { width: NARROW_WIDTH, height: 330, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 30, left: 34 },
}
const VALUE_STEP = 50
// 変動範囲の上限 300 の上に少し余白を残す
const MIN_Y_MAX = 350
/** 最高値・最低値の数字（13px の太字で3けた）の幅の半分 */
const VALUE_HALF_WIDTH = 14

type Props = {
  /** 表示する範囲の記録（自動記録とスキャン。span を渡すなら、その24時間の2日分。渡さないなら1日分。どちらも時間の順） */
  readings: readonly Reading[]
  /** large は日内グラフのページ用。ダッシュボードは standard */
  size?: Size
  /** 表示する24時間。書かなければ記録の日の 0時〜24時 */
  span?: DayWindow
  /** 同じ範囲の値のない記録（インスリン・食事・メモ）。時刻に印を描く */
  notes?: readonly Note[]
}

/**
 * 1日の血糖値の推移。猫の目安を背景の帯で示し、最高値と最低値に数値を添える。
 * 線は15分ごとの自動記録だけで描き、スキャンの点は描かない。最高値・最低値はスキャンも含めて選び、
 * それがスキャンの値なら、数値が何を指すか分かるようにその場所にだけ小さな点を置く
 */
export const DailyChart = (props: Props) => {
  const t = useDictionary().daily
  return props.readings.length === 0 ? (
    <EmptyState>{props.span && props.span.start !== 0 ? t.noRecordsWindow : t.noRecordsDay}</EmptyState>
  ) : (
    <ByWidth wide={<ChartBody {...props} />} narrow={<ChartBody {...props} narrow />} />
  )
}

/** 記録が1件以上あるときのグラフ */
const ChartBody = ({ readings, size = 'standard', span, notes = [], narrow = false }: Props & { narrow?: boolean }) => {
  const dictionary = useDictionary()
  const frame = (narrow ? NARROW_FRAMES : FRAMES)[size]
  const { x0, x1, y0, y1 } = innerBox(frame)
  const values = readings.map((r) => r.value)
  const yMax = Math.max(MIN_Y_MAX, ceilTo(Math.max(...values), VALUE_STEP))
  const x = linearScale(0, MINUTES_PER_DAY, x0, x1)
  const y = linearScale(0, yMax, y0, y1)
  const highest = readings.reduce((a, b) => (b.value > a.value ? b : a))
  const lowest = readings.reduce((a, b) => (b.value < a.value ? b : a))
  const labeled = highest === lowest ? [highest] : [highest, lowest]
  const range = span ?? { date: lowest.date, start: 0 }
  const minutesOf = (r: Reading | Note) => offsetInWindow(r, range)
  const at = (r: Reading) => ({ cx: x(minutesOf(r)), cy: y(r.value) })
  const midnight = midnightIn(range)
  const lineReadings = readings.filter(isAuto)

  return (
    <ChartSvg frame={frame} label={dictionary.daily.title}>
      <GuideBands y={y} x0={x0} x1={x1} />
      <ValueGrid values={ticks(VALUE_STEP, yMax, VALUE_STEP)} y={y} x0={x0} x1={x1} unit={dictionary.glucoseUnit} />
      <TimeAxis x={x} y={y0} startHour={range.start} {...(narrow ? { everyHours: NARROW_TICK_HOURS } : {})} />
      {midnight !== null && <MidnightMarker x={x(midnight)} y0={y0} y1={y1} date={addDays(range.date, 1)} />}

      <NoteMarks notes={notes} xOf={(n) => x(minutesOf(n))} y0={y0} y1={y1} range={range} />

      <ReadingLine segments={splitByGap(lineReadings, MAX_GAP_MINUTES, minutesOf)} at={at} />

      {labeled
        .filter((r) => !isAuto(r))
        .map((r) => (
          <circle {...at(r)} r="3" fill={BAND_COLORS[bandOf(r.value)]} stroke="#fff" stroke-width="1" data-scan-extreme>
            <title>{dictionary.daily.scan(timeInWindow(r, range, dictionary), r.value, dictionary.glucoseUnit)}</title>
          </circle>
        ))}

      {labeled.map((r) => {
        const p = at(r)
        const above = r === highest
        return (
          <text
            // 端の時刻でも、グラフの外にある目盛りや「60 低血糖」と重ならない所に書く
            x={Math.min(Math.max(p.cx, x0 + VALUE_HALF_WIDTH), x1 - VALUE_HALF_WIDTH)}
            y={above ? p.cy - 12 : p.cy + 22}
            text-anchor="middle"
            font-size="13"
            // 数字の後ろを通る線（低血糖の破線や記録の時刻の点線）を、数字のまわりだけ背景の色で隠す
            stroke="var(--surface)"
            stroke-width="4"
            stroke-linejoin="round"
            paint-order="stroke"
            font-weight="700"
            fill="var(--ink)"
          >
            {r.value}
          </text>
        )
      })}
    </ChartSvg>
  )
}
