import type { BandKey } from '../readings/bands'

/** 区分ごとの色（theme.ts の色の変数） */
export const BAND_COLORS: Record<BandKey, string> = {
  high: 'var(--band-high)',
  inRange: 'var(--band-in-range)',
  low: 'var(--band-low)',
  hypo: 'var(--band-hypo)',
}
