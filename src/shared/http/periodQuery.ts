import type { Dictionary } from '../i18n/dictionary'
import { isDateString } from '../readings/date'
import { isPeriodDays, makePeriod, makeRange, type Period } from '../readings/period'

/** 期間の指定（URL のクエリ） */
type PeriodQuery = { days?: string | undefined; start?: string | undefined; end?: string | undefined }

/** 記録のある日（最初と最後） */
export type RecordDates = { first: string; latest: string }

/** 何も選んでいないときの日数（すべてのページで最後の14日間） */
export const DEFAULT_PERIOD_DAYS = 14

/**
 * 「いつから」の初日。最終日より後や日付として読めないものは使わない（undefined）。
 * 記録の最初より前なら記録の最初の日（記録の最初が最終日より後なら最終日）
 */
const startOf = (wanted: string | undefined, first: string, end: string): string | undefined => {
  if (!isDateString(wanted) || wanted > end) return undefined
  const earliest = first < end ? first : end
  return wanted < earliest ? earliest : wanted
}

/**
 * 期間を決める。最終日は ?end= か、記録がある最後の日（?end= が記録の最後より後なら記録の最後の日）。
 * - ?days= があれば、最終日から数えた日数（日数のタブ）
 * - なければ ?start=（いつから）から最終日まで
 * - どちらもなければ、最終日までの14日間
 */
export const choosePeriod = (query: PeriodQuery, dates: RecordDates): Period => {
  const end = isDateString(query.end) && query.end < dates.latest ? query.end : dates.latest
  const days = Number(query.days)
  if (isPeriodDays(days)) return makePeriod(days, end)
  const start = startOf(query.start, dates.first, end)
  return start === undefined ? makePeriod(DEFAULT_PERIOD_DAYS, end) : makeRange(start, end)
}

/** 日数のタブのリンク先。今の URL の「いつから」の指定を外し、日数を入れる */
export const daysHrefOf =
  (url: string) =>
  (days: number): string => {
    const next = new URL(url)
    next.searchParams.delete('start')
    next.searchParams.set('days', String(days))
    return `${next.pathname}${next.search}`
  }

/** 「いつから」の欄で、日付を選んだときに持ち回すクエリ（日数と「いつから」の指定は外す） */
export const keptForStart = (url: string): Record<string, string> =>
  Object.fromEntries([...new URL(url).searchParams].filter(([name]) => name !== 'days' && name !== 'start'))

/** 見出しの期間の書き方（日本語なら「2020年11月5日〜11月18日（14日間）」） */
export const periodLabel = (period: Period, dictionary: Dictionary): string =>
  dictionary.period.label(dictionary.dates.range(period.start, period.end), period.days)
