import { describe, expect, it } from 'bun:test'
import type { Dictionary } from '../i18n/dictionary'
import { ja } from '../i18n/ja'
import { bandLabel } from './bandLabel'
import { type BandKey, HYPO_THRESHOLD, TARGET_RANGE } from './bands'

const KEYS_HIGH_FIRST: readonly BandKey[] = ['high', 'inRange', 'low', 'hypo']

describe('bandLabel（区分の表示名）', () => {
  it('日本語では、高い順に 301以上・80–300・60–79・60未満', () => {
    expect(KEYS_HIGH_FIRST.map((key) => bandLabel(key, ja))).toEqual(['301以上', '80–300', '60–79', '60未満'])
  })

  it('書き方は渡した辞書から取り、数の区切りは辞書によらず同じ', () => {
    const symbols: Dictionary = {
      ...ja,
      range: {
        atLeast: (n) => `>=${n}`,
        between: (low, high) => `${low}..${high}`,
        below: (n) => `<${n}`,
      },
    }
    expect(KEYS_HIGH_FIRST.map((key) => bandLabel(key, symbols))).toEqual(['>=301', '80..300', '60..79', '<60'])
  })
})

describe('lowValueNote（低めの値の印の説明）', () => {
  it('bands.ts の値から作る', () => {
    expect(ja.lowValueNote(TARGET_RANGE.low, HYPO_THRESHOLD)).toBe('80未満は色と印で示す（▽ 60〜79、▼ 60未満）')
  })
})
