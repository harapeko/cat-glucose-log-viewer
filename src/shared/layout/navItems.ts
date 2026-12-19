import type { CatName } from '../cats/coats'
import type { Dictionary } from '../i18n/dictionary'

/** ナビゲーションの項目の名前（辞書の nav.items のキー） */
export type NavItemKey = keyof Dictionary['nav']['items']
/** ナビゲーションのグループの名前（辞書の nav.groups のキー） */
export type NavGroupKey = keyof Dictionary['nav']['groups']

/** ナビゲーションの項目。cat は、そのページの見出しとリンクに出す猫（README の表と同じ） */
type NavItem = { href: string; key: NavItemKey; cat: CatName }

/** ナビゲーションのグループ。viewsRecords は、記録を見るページの集まり（1つずつ行を分け、ほかのグループはその下に置く） */
type NavGroup = { key: NavGroupKey; viewsRecords: boolean; items: readonly NavItem[] }

/** ナビゲーションのグループと項目。毎日見るもの・振り返るもの・ケア・記録の読み込みに分ける（作ったページから足す） */
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    key: 'daily',
    viewsRecords: true,
    items: [
      { href: '/', key: 'dashboard', cat: 'chatora' },
      { href: '/history', key: 'history', cat: 'siam' },
      { href: '/daily', key: 'daily', cat: 'kuro' },
    ],
  },
  {
    key: 'review',
    viewsRecords: true,
    items: [
      { href: '/pattern', key: 'pattern', cat: 'shiro' },
      { href: '/weekly', key: 'weekly', cat: 'mike' },
      { href: '/monthly', key: 'monthly', cat: 'mike' },
      { href: '/doses', key: 'doses', cat: 'hachiware' },
      { href: '/time-in-range', key: 'timeInRange', cat: 'saba' },
    ],
  },
  { key: 'care', viewsRecords: false, items: [{ href: '/care', key: 'care', cat: 'cream' }] },
  { key: 'records', viewsRecords: false, items: [{ href: '/import', key: 'importCsv', cat: 'hachiware' }] },
]

const segmentPrefix = (href: string, path: string) => path === href || path.startsWith(`${href}/`)

/** 今のページに当たる項目の href。いちばん長く一致するものを選ぶ。どれにも当たらなければ null */
export const activeHref = (path: string): string | null => {
  const hrefs = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href))
  const matches = hrefs.filter((href) => (href === '/' ? path === '/' : segmentPrefix(href, path)))
  return matches.toSorted((a, b) => b.length - a.length)[0] ?? null
}

/** サイトの顔。どの項目にも当たらないページにも出す */
export const BRAND_CAT: CatName = 'chatora'

/** そのページの猫 */
export const catOf = (path: string): CatName => {
  const href = activeHref(path)
  return NAV_GROUPS.flatMap((g) => g.items).find((item) => item.href === href)?.cat ?? BRAND_CAT
}

/** 緊急時の対応のページ。急いで読む人の目を引かないよう、見出しとページの下に猫を出さない */
const EMERGENCY_PATH = '/care/daily/emergency'

export const isEmergency = (path: string): boolean => segmentPrefix(EMERGENCY_PATH, path)

/** 記録を扱うページか。ケアガイドと「このサイトについて」の文章は、読み込んだ記録によらない */
export const showsRecords = (path: string): boolean => {
  const href = activeHref(path)
  return href !== null && href !== '/care'
}
