import { css } from 'hono/css'
import { useDictionary } from '../i18n/useDictionary'
import { type BandKey, bandOf } from '../readings/bands'
import { bandLabel } from '../readings/bandLabel'

// 低めの値（目安の下限 80 未満）だけ範囲の色を付ける。高い値はほとんどの日に当てはまり、色が意味を持たない。
// 白黒で印刷しても分かるように、色に加えて印を前に付ける。色はクラスで付ける（style 属性は CSP で止まる）
const LOW_MARKS: Partial<Record<BandKey, { mark: string; className: Promise<string> }>> = {
  low: {
    mark: '▽',
    className: css`
      color: var(--low-ink);
    `,
  },
  hypo: {
    mark: '▼',
    className: css`
      color: var(--hypo-ink);
    `,
  },
}

/** 値を書く。目安の下限未満なら、範囲の色の太字に印を添え、範囲の名前をツールチップに出す */
export const LowValue = ({ value }: { value: number }) => {
  const dictionary = useDictionary()
  const band = bandOf(value)
  const low = LOW_MARKS[band]
  return low === undefined ? (
    <>{value}</>
  ) : (
    <strong class={low.className} title={bandLabel(band, dictionary)}>
      {low.mark}
      {value}
    </strong>
  )
}
