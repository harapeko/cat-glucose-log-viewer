import { describe, expect, it } from 'bun:test'
import { activeHref, NAV_GROUPS } from './navItems'

describe('activeHref', () => {
  it.each([
    ['/', '/'],
    ['/daily', '/daily'],
    ['/import', '/import'],
    ['/import/confirm', '/import'],
  ])('%s では %s を選ぶ', (path, href) => expect(activeHref(path)).toBe(href))

  it.each(['/nope', '/dailyfoo', '/importer'])('%s はどの項目にも当たらない', (path) =>
    expect(activeHref(path)).toBeNull(),
  )
})

describe('NAV_GROUPS', () => {
  it('同じ href を2回出さない', () => {
    const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href))
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })
})
