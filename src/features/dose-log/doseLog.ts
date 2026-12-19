import type { Dictionary } from '../../shared/i18n/dictionary'
import { addDays } from '../../shared/readings/date'
import { isAuto } from '../../shared/readings/kind'
import { sortReadings } from '../../shared/readings/query'
import type { Note, Reading } from '../../shared/readings/types'

// 投与と食事の記録。1日1行に、朝・夜の注射と、食べたものを並べる。
// 事実だけを並べる。単位は合計・平均しない。投与量の判断もしない

/** この時刻から夜の注射とする（15時より前が朝。0時を過ぎて打った夜の注射は、翌日の朝に入る） */
export const EVENING_FROM = '15:00'

/** 「打つ前」「食前」の値を探す幅（分）。自動記録は15分ごとなので、その時刻以前の15分に必ず1つある */
export const BEFORE_MINUTES = 15

/** 注射前の食事を探す幅（分）。注射の3時間前から（前の注射より後）の食事を、注射前の食事とみなす */
export const MEAL_LOOKBACK_MINUTES = 180

/** 最低値は、打ってからこの時間がたったあとの記録から探す（打った直後の値を「最低」と書かないため） */
export const LOWEST_FROM_MINUTES = 60

type Timed = { date: string; time: string }

/** 注射から次の注射までの最低値 */
type Lowest = {
  reading: Reading
  /** 打ってから何分後か */
  minutesAfter: number
  /** 次の注射までの値か。次の注射がまだなければ false（記録の最後まで） */
  untilNext: boolean
}

/** 注射前の食事1つ */
type MealBefore = Timed & {
  /** 注射の何分前か */
  minutesBefore: number
}

export type Injection = Timed & {
  /** 入れた単位の数（持効型・超速効型の欄の順。同じ時刻の記録はすべて並べる。数を入れていなければ空） */
  units: number[]
  /** 注射前の食事（注射の3時間前から注射の時刻まで、かつ前の注射より後）。古い順、同じ時刻は1つ */
  mealsBefore: MealBefore[]
  /** 食前の値（注射前の最初の食事の時刻以前15分以内のいちばん新しい自動記録） */
  beforeMeal: Reading | undefined
  /** 打つ前の値（注射の時刻以前15分以内のいちばん新しい自動記録） */
  before: Reading | undefined
  /** 打って1時間後から次の注射までの最低値（スキャンも含む）。その間に記録がなければ undefined */
  lowest: Lowest | undefined
}

export type DoseDay = {
  date: string
  morning: Injection[]
  evening: Injection[]
  /** 食事の記録がある値のない記録（時刻の順）。同じ時刻のメモも添えて書く（インスリンの部分は除く） */
  meals: Note[]
}

const epochMinutes = (t: Timed): number => Date.parse(`${t.date}T${t.time}:00Z`) / 60_000
const byDateTime = (a: Timed, b: Timed): number => epochMinutes(a) - epochMinutes(b)

/** 記録と、その日時（分）。注射ごとに全部の記録の日時を読み直さないよう、先に1回だけ数にしておく */
type Stamped = { reading: Reading; at: number }
const stamped = (sorted: readonly Reading[]): Stamped[] =>
  sorted.map((reading) => ({ reading, at: epochMinutes(reading) }))

/** その時刻以前 BEFORE_MINUTES 分以内のいちばん新しい自動記録（autos は日時の順） */
const autoBefore = (autos: readonly Stamped[], at: Timed): Reading | undefined => {
  const target = epochMinutes(at)
  let found: Reading | undefined
  for (const s of autos) {
    if (s.at > target) break
    if (s.at >= target - BEFORE_MINUTES) found = s.reading
  }
  return found
}

/** 打って1時間後から次の注射まで（次がなければ記録の最後まで）の最低値。同じ値なら早いほう（sorted は日時の順） */
const lowestAfter = (sorted: readonly Stamped[], from: Timed, next: Timed | undefined): Lowest | undefined => {
  const injectedAt = epochMinutes(from)
  const start = injectedAt + LOWEST_FROM_MINUTES
  const end = next ? epochMinutes(next) : Infinity
  const best = sorted
    .filter((s) => s.at >= start && s.at < end)
    .reduce<Stamped | undefined>(
      (low, s) => (low === undefined || s.reading.value < low.reading.value ? s : low),
      undefined,
    )
  return best && { reading: best.reading, minutesAfter: best.at - injectedAt, untilNext: next !== undefined }
}

/** 注射前の食事: 注射の3時間前から注射の時刻まで、かつ前の注射より後の食事（mealNotes は日時の順）。同じ時刻は1つにする */
const mealsBeforeOf = (mealNotes: readonly Note[], inj: Timed, prev: Timed | undefined): MealBefore[] => {
  const at = epochMinutes(inj)
  const from = Math.max(at - MEAL_LOOKBACK_MINUTES, prev ? epochMinutes(prev) + 1 : -Infinity)
  const meals: MealBefore[] = []
  for (const n of mealNotes) {
    const t = epochMinutes(n)
    const same = meals.at(-1)
    if (t < from || t > at || (same?.date === n.date && same.time === n.time)) continue
    meals.push({ date: n.date, time: n.time, minutesBefore: at - t })
  }
  return meals
}

/** すべての注射（日時の順）。食事かインスリンかは、記録タイプで見分けた Note の欄で決める */
const injectionsOf = (notes: readonly Note[]): (Timed & { units: number[] })[] =>
  notes
    .filter((n) => n.insulin.length > 0)
    .map((n) => ({ date: n.date, time: n.time, units: n.insulin.flatMap((record) => record.units) }))
    .toSorted(byDateTime)

/**
 * 期間の1日ごとの行。注射も食事もない日は出さない。
 * readings はスキャンを含むすべての記録、notes は値のない記録。最低値と打つ前の値を期間の外まで探すので、期間で絞らずに渡す
 */
export const doseDays = (
  readings: readonly Reading[],
  notes: readonly Note[],
  { start, end }: { start: string; end: string },
): DoseDay[] => {
  const sorted = stamped(sortReadings(readings))
  const autos = sorted.filter((s) => isAuto(s.reading))
  const mealNotes = notes.filter((n) => n.meals.length > 0).toSorted(byDateTime)
  const all = injectionsOf(notes)
  const injections: Injection[] = all.map((inj, i) => {
    const mealsBefore = mealsBeforeOf(mealNotes, inj, all[i - 1])
    const first = mealsBefore[0]
    return {
      ...inj,
      mealsBefore,
      beforeMeal: first && autoBefore(autos, first),
      before: autoBefore(autos, inj),
      lowest: lowestAfter(sorted, inj, all[i + 1]),
    }
  })
  const days: DoseDay[] = []
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const dayInjections = injections.filter((inj) => inj.date === date)
    const meals = mealNotes.filter((n) => n.date === date)
    if (dayInjections.length === 0 && meals.length === 0) continue
    days.push({
      date,
      morning: dayInjections.filter((inj) => inj.time < EVENING_FROM),
      evening: dayInjections.filter((inj) => inj.time >= EVENING_FROM),
      meals,
    })
  }
  return days
}

/** 注射からの経過（「+10:07」） */
export const formatElapsed = (minutes: number): string =>
  `+${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`

/** 最低値・注射前の食事の時刻。注射と同じ日なら時刻だけ、前日・翌日・それより離れた日は辞書の書き方で日を添える */
export const formatWhen = (at: Timed, injectionDate: string, dictionary: Dictionary): string => {
  const t = dictionary.doses
  if (at.date === injectionDate) return at.time
  if (at.date === addDays(injectionDate, -1)) return t.prevDay(at.time)
  if (at.date === addDays(injectionDate, 1)) return t.nextDay(at.time)
  return `${dictionary.dates.monthDay(at.date)} ${at.time}`
}
