/** 値の範囲 [d0, d1] を画面の範囲 [r0, r1] に変換する関数を作る */
export const linearScale =
  (d0: number, d1: number, r0: number, r1: number) =>
  (value: number): number =>
    r0 + ((value - d0) / (d1 - d0)) * (r1 - r0)

/** step の倍数に切り上げる */
export const ceilTo = (value: number, step: number): number => Math.ceil(value / step) * step

/** from から to まで step 刻みの数列（両端を含む） */
export const ticks = (from: number, to: number, step: number): number[] => {
  const result: number[] = []
  for (let v = from; v <= to; v += step) result.push(v)
  return result
}

/** グラフの描画領域。SVG の viewBox 内の座標で表す。 */
export type Frame = {
  width: number
  height: number
  top: number
  right: number
  bottom: number
  left: number
}

export const innerBox = (f: Frame) => ({
  x0: f.left,
  x1: f.width - f.right,
  y0: f.height - f.bottom,
  y1: f.top,
})

export const MINUTES_PER_DAY = 24 * 60

/** 範囲の始まりから minutes 分の時刻（例: 18時から 360 分 → 00:00）。0時から始まる軸の右端だけは 24:00 と書く */
export const timeLabel = (minutes: number, startHour = 0): string => {
  const total = startHour * 60 + minutes
  const hour = startHour === 0 && minutes === MINUTES_PER_DAY ? 24 : Math.floor(total / 60) % 24
  return `${String(hour).padStart(2, '0')}:00`
}
