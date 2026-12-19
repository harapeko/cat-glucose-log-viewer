import { useDictionary } from '../../shared/i18n/useDictionary'
import { isAuto } from '../../shared/readings/kind'
import { noteText } from '../../shared/readings/note'
import type { Note } from '../../shared/readings/types'
import { LowValue } from '../../shared/ui/LowValue'
import { formatElapsed, formatWhen, type Injection } from './doseLog'

// 投与と食事の記録の表のマスの中身。表の組み立てと見た目は DoseLogTable.tsx

/** 注射前の食事。1つずつ「08:40（59分前）」と書く。注射と同じ時刻なら、打つ前か後かは分からないので「同時刻」 */
const MealLines = ({ inj }: { inj: Injection }) => {
  const dictionary = useDictionary()
  const t = dictionary.doses
  return inj.mealsBefore.length === 0 ? (
    <div class="sub">
      {t.mealsBefore} {dictionary.noValue}
    </div>
  ) : (
    <>
      <div class="sub">{t.mealsBefore}</div>
      {inj.mealsBefore.map((m) => (
        <div class="sub indent">{t.mealBefore(formatWhen(m, inj.date, dictionary), m.minutesBefore)}</div>
      ))}
    </>
  )
}

/** 食前と打つ前。同じ自動記録なら1行にまとめる */
const BeforeLines = ({ inj }: { inj: Injection }) => {
  const t = useDictionary().doses
  const meal = inj.beforeMeal
  const before = inj.before
  if (meal && before && meal.date === before.date && meal.time === before.time)
    return <div class="sub">{t.beforeBoth(before.value, before.time)}</div>
  return (
    <>
      <div class="sub">{t.beforeMeal(meal?.value, meal?.time)}</div>
      <div class="sub">{t.before(before?.value, before?.time)}</div>
    </>
  )
}

/** 1回の注射: 時刻と単位、注射前の食事、食前・打つ前 */
const InjectionItem = ({ inj }: { inj: Injection }) => (
  <li>
    <div class="head">
      <strong>{inj.time}</strong> {useDictionary().doses.units(inj.units)}
    </div>
    <MealLines inj={inj} />
    <BeforeLines inj={inj} />
  </li>
)

/** 1回の注射の最低値: 値を大きく、その下に時刻と経過、スキャンなら S */
const LowestItem = ({ inj }: { inj: Injection }) => {
  const dictionary = useDictionary()
  const lowest = inj.lowest
  if (!lowest) return <li>{dictionary.noValue}</li>
  return (
    <li>
      <div class="low">
        <LowValue value={lowest.reading.value} />
      </div>
      <div class="sub">
        {formatWhen(lowest.reading, inj.date, dictionary)} / {formatElapsed(lowest.minutesAfter)}
        {isAuto(lowest.reading) ? '' : dictionary.doses.scanMark}
      </div>
      {lowest.untilNext ? null : <div class="sub">{dictionary.doses.untilEnd}</div>}
    </li>
  )
}

export const Injections = ({ list }: { list: readonly Injection[] }) =>
  list.length === 0 ? (
    <>{useDictionary().noValue}</>
  ) : (
    <ul>
      {list.map((inj) => (
        <InjectionItem inj={inj} />
      ))}
    </ul>
  )

export const Lowests = ({ list }: { list: readonly Injection[] }) =>
  list.length === 0 ? (
    <>{useDictionary().noValue}</>
  ) : (
    <ul>
      {list.map((inj) => (
        <LowestItem inj={inj} />
      ))}
    </ul>
  )

/** 食べたもの。食事と同じ時刻のメモも添え、インスリンの部分は書かない（注射の列に書くので） */
export const Meals = ({ list }: { list: readonly Note[] }) => {
  const dictionary = useDictionary()
  return (
    <ul>
      {list.map((note) => (
        <li>
          {note.time} {noteText({ ...note, insulin: [] }, dictionary)}
        </li>
      ))}
    </ul>
  )
}
