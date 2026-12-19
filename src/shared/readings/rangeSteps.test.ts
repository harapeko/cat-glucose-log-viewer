import { describe, expect, it } from 'bun:test'
import { ja } from '../i18n/ja'
import { stepLabel } from './bandLabel'
import { rangeSteps, stepMatches } from './rangeSteps'

const labelsOf = (max: number) => rangeSteps(max).map((s) => stepLabel(s, ja))
const bandOfLabel = (label: string) => rangeSteps(489).find((s) => stepLabel(s, ja) === label)?.band

describe('rangeSteps（「目標範囲内であった時間」の段）', () => {
  it('80 から上は 100 ずつに分け、記録全体の最高値を含む段まで出す（489 なら 401–500 まで）', () => {
    expect(labelsOf(489)).toEqual(['401–500', '301–400', '201–300', '101–200', '80–100', '60–79', '60未満'])
  })

  it('最高値が段の上の端ちょうどならその段まで、1 超えたら次の段を足す', () => {
    expect(labelsOf(500)[0]).toBe('401–500')
    expect(labelsOf(501)[0]).toBe('501–600')
  })

  it('記録が低くても、301–400 の段はいつも出す', () => {
    expect(labelsOf(0)[0]).toBe('301–400')
    expect(labelsOf(250)[0]).toBe('301–400')
  })

  it.each([
    [55, '60未満'],
    [60, '60–79'],
    [79, '60–79'],
    [80, '80–100'],
    [100, '80–100'],
    [101, '101–200'],
    [200, '101–200'],
    [201, '201–300'],
    [300, '201–300'],
    [301, '301–400'],
    [400, '301–400'],
    [401, '401–500'],
  ])('%i mg/dL は %s の段', (value, label) => {
    expect(
      rangeSteps(489)
        .filter((s) => stepMatches(s, value))
        .map((s) => stepLabel(s, ja)),
    ).toEqual([label])
  })

  it('80〜300 の段は目安の範囲内、それより上は高い、60–79 と 60未満は低め・低血糖として扱う', () => {
    expect(['80–100', '101–200', '201–300'].map(bandOfLabel)).toEqual(['inRange', 'inRange', 'inRange'])
    expect(['301–400', '401–500'].map(bandOfLabel)).toEqual(['high', 'high'])
    expect(['60–79', '60未満'].map(bandOfLabel)).toEqual(['low', 'hypo'])
  })
})
