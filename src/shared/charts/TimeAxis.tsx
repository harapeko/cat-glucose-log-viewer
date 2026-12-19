import { MINUTES_PER_DAY, ticks, timeLabel } from './scale'

type Props = {
  /** 分（0〜1440）を x 座標に変換する関数 */
  x: (minutes: number) => number
  /** 軸を引く y 座標 */
  y: number
  everyHours?: number
  /** 軸の左端の時刻（時）。18 なら 18:00 から翌日の 18:00 まで */
  startHour?: number
}

/** 24時間の横軸（ふだんは 0:00〜24:00） */
export const TimeAxis = ({ x, y, everyHours = 3, startHour = 0 }: Props) => (
  <g>
    <line x1={x(0)} x2={x(MINUTES_PER_DAY)} y1={y} y2={y} stroke="var(--muted)" stroke-width="1" />
    {ticks(0, MINUTES_PER_DAY, everyHours * 60).map((m) => (
      <g>
        <line x1={x(m)} x2={x(m)} y1={y} y2={y + 5} stroke="var(--muted)" stroke-width="1" />
        <text x={x(m)} y={y + 20} text-anchor="middle" font-size="12" fill="var(--muted)">
          {timeLabel(m, startHour)}
        </text>
      </g>
    ))}
  </g>
)
