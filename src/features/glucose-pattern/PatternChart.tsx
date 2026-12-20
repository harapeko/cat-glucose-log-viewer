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
import { TimeAxis } from '../../shared/charts/TimeAxis'
import { ValueGrid } from '../../shared/charts/ValueGrid'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { CareKind, CareMark } from '../../shared/readings/care'
import { toMinutes } from '../../shared/readings/date'
import { EmptyState } from '../../shared/ui/EmptyState'
import { type FilledHour, type HourStat, type Quantiles, runsOf } from './hourlyPattern'

// standard: 下の余白に、時刻の目盛りと、食事・インスリンの2段を置く
// week: 週ごとに並べるグラフ。食事・インスリンの段だけを省き、グラフの部分の高さ（縦軸の縮尺）は standard と同じにする
const FRAMES = {
  standard: { width: 760, height: 400, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 84, left: 64 },
  week: { width: 760, height: 342, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 26, left: 64 },
} as const satisfies Record<string, Frame>
type Size = keyof typeof FRAMES
// スマホの幅。「食事」「インスリン」は右の余白に書き、左の余白は3けたの目盛りが入る分だけにする
const NARROW_FRAMES: Record<Size, Frame> = {
  standard: { width: NARROW_WIDTH, height: 330, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 84, left: 34 },
  week: { width: NARROW_WIDTH, height: 272, top: 24, right: GUIDE_LABEL_MARGIN, bottom: 26, left: 34 },
}
const VALUE_STEP = 50
// 変動範囲の上限 300 の上に少し余白を残す（日内グラフと同じ）
const MIN_Y_MAX = 350
const CARE_ROWS: readonly { kind: CareKind; offset: number; color: string }[] = [
  { kind: 'meal', offset: 46, color: 'var(--band-low)' },
  { kind: 'insulin', offset: 68, color: 'var(--mark)' },
]

/** 右の余白に書くときの、線との間。「インスリン」（11px で 55）が GUIDE_LABEL_MARGIN に収まる */
const CARE_LABEL_GAP = 5

type Props = {
  hours: readonly HourStat[]
  /** 食事とインスリンの印。week では描かない */
  marks?: readonly CareMark[]
  size?: Size
  /** 縦軸の上の端の候補。期間全体と週ごとのグラフで縦軸をそろえるために渡す */
  top?: number
}

/**
 * 期間の記録を1日の時刻に重ねたグラフ。薄い帯 = 5〜95%、濃い帯 = 25〜75%、線 = 中央値。
 * 背景は猫の目安。下の段に食事とインスリンの時刻を印で出す（量は出さない）
 */
export const PatternChart = (props: Props) =>
  runsOf(props.hours).length === 0 ? (
    <EmptyState>{useDictionary().daily.noRecordsPeriod}</EmptyState>
  ) : (
    <ByWidth wide={<ChartBody {...props} />} narrow={<ChartBody {...props} narrow />} />
  )

/** 記録が1件以上あるときのグラフ */
const ChartBody = ({
  hours,
  marks = [],
  size = 'standard',
  top: sharedTop,
  narrow = false,
}: Props & { narrow?: boolean }) => {
  const dictionary = useDictionary()
  const t = dictionary.pattern
  const runs = runsOf(hours)
  const frame = (narrow ? NARROW_FRAMES : FRAMES)[size]
  const { x0, x1, y0, y1 } = innerBox(frame)
  const top = sharedTop ?? Math.max(...runs.flat().map((h) => h.quantiles.p95))
  const yMax = Math.max(MIN_Y_MAX, ceilTo(top, VALUE_STEP))
  const x = linearScale(0, MINUTES_PER_DAY, x0, x1)
  const y = linearScale(0, yMax, y0, y1)
  // 各時間の真ん中（00:30、01:30…）に点を置く
  const xOf = (h: HourStat) => x(h.hour * 60 + 30)
  // 前後に記録のない1時間は、点が1つだけで帯の幅が0になるので、その1時間の幅（00分〜60分）に広げる
  const edgesOf = (run: readonly FilledHour[]): { x: number; h: FilledHour }[] =>
    run.length === 1 && run[0]
      ? [
          { x: x(run[0].hour * 60), h: run[0] },
          { x: x(run[0].hour * 60 + 60), h: run[0] },
        ]
      : run.map((h) => ({ x: xOf(h), h }))
  const band = (run: readonly FilledHour[], low: keyof Quantiles, high: keyof Quantiles) =>
    [
      ...edgesOf(run).map((p) => `${p.x},${y(p.h.quantiles[high])}`),
      ...edgesOf(run)
        .toReversed()
        .map((p) => `${p.x},${y(p.h.quantiles[low])}`),
    ].join(' ')

  return (
    <ChartSvg frame={frame} label={t.title}>
      <GuideBands y={y} x0={x0} x1={x1} />
      <ValueGrid values={ticks(VALUE_STEP, yMax, VALUE_STEP)} y={y} x0={x0} x1={x1} unit={dictionary.glucoseUnit} />
      <TimeAxis x={x} y={y0} {...(narrow ? { everyHours: NARROW_TICK_HOURS } : {})} />

      {runs.map((run) => (
        <g>
          <polygon points={band(run, 'p5', 'p95')} fill="var(--pattern-outer)" data-band="5-95" />
          <polygon points={band(run, 'p25', 'p75')} fill="var(--pattern-inner)" data-band="25-75" />
          <polyline
            points={run.map((h) => `${xOf(h)},${y(h.quantiles.p50)}`).join(' ')}
            fill="none"
            stroke="var(--pattern-line)"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
          {run.map((h) => (
            <circle cx={xOf(h)} cy={y(h.quantiles.p50)} r="2.5" fill="var(--pattern-line)">
              <title>
                {t.medianTitle({
                  hour: t.hour(h.hour),
                  value: Math.round(h.quantiles.p50),
                  unit: dictionary.glucoseUnit,
                  days: h.days,
                  count: h.count,
                })}
              </title>
            </circle>
          ))}
        </g>
      ))}

      {(size === 'week' ? [] : CARE_ROWS).map((row) => {
        const cy = y0 + row.offset
        const label = t[row.kind]
        return (
          <g data-care={row.kind}>
            <text
              x={narrow ? x1 + CARE_LABEL_GAP : x0 - 8}
              y={cy + 4}
              text-anchor={narrow ? 'start' : 'end'}
              font-size="11"
              fill="var(--muted)"
            >
              {label}
            </text>
            <line x1={x0} x2={x1} y1={cy} y2={cy} stroke="var(--grid)" stroke-width="1" />
            {marks
              .filter((m) => m.kind === row.kind)
              .map((m) => (
                <circle cx={x(toMinutes(m.time))} cy={cy} r="4.5" fill={row.color} fill-opacity="0.55">
                  <title>{`${m.date} ${m.time}  ${label}`}</title>
                </circle>
              ))}
          </g>
        )
      })}
    </ChartSvg>
  )
}
