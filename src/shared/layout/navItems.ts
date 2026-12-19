import type { Dictionary } from '../i18n/dictionary'

/** ナビゲーションの項目の名前（辞書の nav.items のキー） */
export type NavItemKey = keyof Dictionary['nav']['items']
/** ナビゲーションのグループの名前（辞書の nav.groups のキー） */
export type NavGroupKey = keyof Dictionary['nav']['groups']

/** ナビゲーションのグループと項目。毎日見るもの・振り返るもの・記録の読み込みに分ける（作ったページから足す） */
export const NAV_GROUPS: readonly { key: NavGroupKey; items: readonly { href: string; key: NavItemKey }[] }[] = [
  {
    key: 'daily',
    items: [
      { href: '/', key: 'dashboard' },
      { href: '/history', key: 'history' },
      { href: '/daily', key: 'daily' },
    ],
  },
  {
    key: 'review',
    items: [
      { href: '/pattern', key: 'pattern' },
      { href: '/weekly', key: 'weekly' },
      { href: '/monthly', key: 'monthly' },
      { href: '/doses', key: 'doses' },
      { href: '/time-in-range', key: 'timeInRange' },
    ],
  },
  { key: 'care', items: [{ href: '/care', key: 'care' }] },
  { key: 'records', items: [{ href: '/import', key: 'importCsv' }] },
]

const segmentPrefix = (href: string, path: string) => path === href || path.startsWith(`${href}/`)

/** 今のページに当たる項目の href。いちばん長く一致するものを選ぶ。どれにも当たらなければ null */
export const activeHref = (path: string): string | null => {
  const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href))
  const matches = hrefs.filter((href) => (href === '/' ? path === '/' : segmentPrefix(href, path)))
  return matches.toSorted((a, b) => b.length - a.length)[0] ?? null
}
