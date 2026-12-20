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

/** スマホの幅で見せるグラフ（ByWidth の narrow）の座標の幅。iPhone の本文の幅（約 350px）に近くし、文字をほぼそのままの大きさで出す */
export const NARROW_WIDTH = 360
/** 同じく、時刻の目盛りの間隔（時間）。3時間ごとだと、時刻の文字が隣とくっつく */
export const NARROW_TICK_HOURS = 6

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
