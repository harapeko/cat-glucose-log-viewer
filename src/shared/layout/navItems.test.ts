import { describe, expect, it } from 'bun:test'
import { emergencyArticles } from '../../features/care-guide/navigation'
import { activeHref, catOf, isEmergency, NAV_GROUPS } from './navItems'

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

describe('catOf', () => {
  it.each([
    ['/', 'chatora'],
    ['/daily', 'kuro'],
    ['/care/daily/insulin', 'cream'],
    ['/about', 'chatora'],
  ])('%s の猫は %s', (path, cat) => expect(catOf(path)).toBe(cat as ReturnType<typeof catOf>))
})

describe('isEmergency', () => {
  it('ケアガイドの緊急時の記事は、どれも当たる', () => {
    const links = emergencyArticles()
    expect(links.length).toBeGreaterThan(0)
    expect(links.filter((link) => !isEmergency(link.href))).toStrictEqual([])
  })

  it.each(['/', '/care', '/care/daily/insulin'])('%s は当たらない', (path) => expect(isEmergency(path)).toBe(false))
})
