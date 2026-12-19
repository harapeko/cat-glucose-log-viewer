import { describe, expect, it } from 'bun:test'
import { COATS, type CatName, coatColors, withMarkings } from './coats'
import { colorPaths, grid } from './pixels'
import * as shapes from './shapes'

describe('colorPaths', () => {
  it('横に続く同じ色を1つの四角にし、色ごとにまとめる。「.」は描かない', () => {
    const rows = grid(`
KK.K
.OO.
`)
    expect(colorPaths(rows, { K: '#000', O: '#f80' })).toStrictEqual([
      { color: '#000', d: 'M0 0h2v1h-2zM3 0h1v1h-1z' },
      { color: '#f80', d: 'M1 1h2v1h-2z' },
    ])
  })

  it('色の決まっていない文字があれば止める', () => {
    expect(() => colorPaths(['X'], {})).toThrow('色のない文字: X')
  })
})

describe('猫の絵', () => {
  it.each(Object.keys(COATS) as CatName[])('%s は、どの形にも色がそろっている', (cat) => {
    for (const shape of Object.values(shapes)) {
      expect(colorPaths(shape, coatColors(cat)).length).toBeGreaterThan(0)
    }
    expect(colorPaths(withMarkings(shapes.FACE, cat), coatColors(cat)).length).toBeGreaterThan(0)
  })
})
