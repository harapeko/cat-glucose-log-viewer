import { describe, expect, it } from 'bun:test'
import { ja } from '../../shared/i18n/ja'
import type { Note } from '../../shared/readings/types'
import { autoReading, reading } from '../../testing/readings'
import {
  BEFORE_MINUTES,
  doseDays,
  EVENING_FROM,
  formatElapsed,
  formatWhen,
  type Injection,
  LOWEST_FROM_MINUTES,
  MEAL_LOOKBACK_MINUTES,
} from './doseLog'

type Parts = Partial<Pick<Note, 'insulin' | 'meals' | 'memos'>>
const note = (date: string, time: string, parts: Parts): Note => ({
  date,
  time,
  insulin: [],
  meals: [],
  memos: [],
  ...parts,
})
/** インスリンの記録（数は単位） */
const insulin = (...units: number[]): Parts => ({ insulin: [{ units }] })
/** 食事の記録（グラム） */
const meal = (...grams: number[]): Parts => ({
  meals: grams.map((g) => ({ amounts: [{ unit: 'g' as const, value: g }] })),
})
const memo = (text: string): Parts => ({ memos: [text] })
const meals = (inj: Injection | undefined) => inj && { mealsBefore: inj.mealsBefore, beforeMeal: inj.beforeMeal }
const dayOf = (readings: Parameters<typeof doseDays>[0], notes: Parameters<typeof doseDays>[1]) =>
  doseDays(readings, notes, { start: '2020-11-20', end: '2020-11-20' })[0]
const when = (date: string, time: string, injection: string) => formatWhen({ date, time }, injection, ja)

// 11/24 08:07 朝の注射（07:55 の食事 15g の12分後）
//   食前 = 07:55 以前15分以内の自動記録 → 07:50 の 281。打つ前 = 08:07 以前15分以内 → 08:05 の 294（08:11 の 305 は打った後なので使わない）
//   最低 = 09:07（1時間後）から 20:34（次の注射）より前: 09:00 の 61 は1時間たつ前、20:34 の 45 は次の注射の時刻なので入らない。
//          16:42 のスキャン 88 と 17:00 の 88 が同じ値 → 早い 16:42（8時間35分後）
// 11/24 20:34 夜の注射（18:10 の食事の2時間24分後。20:34 − 3時間 = 17:34 より後なので、注射前の食事）
//   食前 = 18:00 の 140。打つ前 = 20:34 ちょうどの 45。最低 = 21:34 から 11/25 08:41 まで → 11/25 06:00 の 125（9時間26分後）
// 11/25 08:41 朝の注射（3時間前からの食事なし）。打つ前 = 08:26〜08:41 に自動記録なし → —
//   最低 = 09:41 から記録の最後まで → 11:00 の 310（09:00 の 390 は1時間たつ前）
const READINGS = [
  autoReading('2020-11-24', '07:50', 281),
  autoReading('2020-11-24', '08:05', 294),
  autoReading('2020-11-24', '08:11', 305),
  autoReading('2020-11-24', '09:00', 61),
  autoReading('2020-11-24', '12:00', 220),
  reading('2020-11-24', '16:42', 88),
  autoReading('2020-11-24', '17:00', 88),
  autoReading('2020-11-24', '18:00', 140),
  autoReading('2020-11-24', '20:34', 45),
  autoReading('2020-11-25', '00:00', 210),
  autoReading('2020-11-25', '06:00', 125),
  autoReading('2020-11-25', '09:00', 390),
  autoReading('2020-11-25', '11:00', 310),
]
const NOTES = [
  note('2020-11-24', '20:34', insulin(1)),
  note('2020-11-24', '07:55', meal(15)),
  note('2020-11-24', '08:07', insulin(2)),
  note('2020-11-24', '18:10', meal(10, 12)),
  note('2020-11-24', '19:30', memo('メモだけ')),
  note('2020-11-25', '08:41', { ...insulin(2), ...memo('おやつ') }),
]

describe('doseDays（投与と食事の記録）', () => {
  const days = doseDays(READINGS, NOTES, { start: '2020-11-23', end: '2020-11-25' })
  const [d24, d25] = days

  it('注射か食事のある日だけを、古い順に出す（11/23 は注射も食事もないので出さない）', () => {
    expect(days.map((d) => d.date)).toStrictEqual(['2020-11-24', '2020-11-25'])
  })

  it(`朝の注射は ${EVENING_FROM} より前、夜の注射は ${EVENING_FROM} から。単位は欄に入れた数のまま`, () => {
    expect(d24?.morning.map((i) => [i.time, i.units])).toStrictEqual([['08:07', [2]]])
    expect(d24?.evening.map((i) => [i.time, i.units])).toStrictEqual([['20:34', [1]]])
    expect(d25?.evening).toStrictEqual([])
  })

  it('打つ前は、注射の時刻以前15分以内のいちばん新しい自動記録（打った後の記録は使わない）', () => {
    expect(d24?.morning[0]?.before).toStrictEqual(autoReading('2020-11-24', '08:05', 294))
    expect(d24?.evening[0]?.before?.value).toBe(45) // 注射の時刻ちょうどは「打つ前」に入る
    expect(d25?.morning[0]?.before).toBeUndefined()
  })

  it('注射前の食事と注射の何分前か、食前の値（最初の食事の時刻以前15分以内の自動記録）', () => {
    // 08:07 − 07:55 = 12分前。20:34 − 18:10 = 2時間24分 = 144分前（19:30 のメモだけの記録は食事ではない）
    expect(meals(d24?.morning[0])).toStrictEqual({
      mealsBefore: [{ date: '2020-11-24', time: '07:55', minutesBefore: 12 }],
      beforeMeal: autoReading('2020-11-24', '07:50', 281),
    })
    expect(meals(d24?.evening[0])).toStrictEqual({
      mealsBefore: [{ date: '2020-11-24', time: '18:10', minutesBefore: 144 }],
      beforeMeal: autoReading('2020-11-24', '18:00', 140),
    })
    expect(meals(d25?.morning[0])).toStrictEqual({ mealsBefore: [], beforeMeal: undefined })
  })

  it('注射前の食事はすべて古い順に並べ、注射の後の食事は入れない', () => {
    // 19:20 − 17:40 = 1時間40分 = 100分前、19:20 − 18:05 = 1時間15分 = 75分前。19:25 の食事は打った後
    // 食前 = 最初の食事 17:40 以前15分以内 → 17:35 の 152（17:50 の 128 は食事の後）
    const [day] = doseDays(
      [autoReading('2020-11-26', '17:35', 152), autoReading('2020-11-26', '17:50', 128)],
      [
        note('2020-11-26', '17:40', meal(8)),
        note('2020-11-26', '18:05', { meals: [{ amounts: [] }], ...memo('おやつ') }),
        note('2020-11-26', '19:20', insulin(2)),
        note('2020-11-26', '19:25', meal(7)),
      ],
      { start: '2020-11-26', end: '2020-11-26' },
    )
    expect(day?.evening[0]?.mealsBefore).toStrictEqual([
      { date: '2020-11-26', time: '17:40', minutesBefore: 100 },
      { date: '2020-11-26', time: '18:05', minutesBefore: 75 },
    ])
    expect(day?.evening[0]?.beforeMeal?.value).toBe(152)
  })

  it(`最低は打って${LOWEST_FROM_MINUTES}分後から次の注射の前まで。スキャンも含め、同じ値なら早いほう`, () => {
    expect(d24?.morning[0]?.lowest).toStrictEqual({
      reading: reading('2020-11-24', '16:42', 88),
      minutesAfter: 8 * 60 + 35,
      untilNext: true,
    })
  })

  it('最低は日をまたいで次の注射まで探す', () => {
    expect(d24?.evening[0]?.lowest).toMatchObject({ reading: { date: '2020-11-25', time: '06:00', value: 125 } })
    expect(d24?.evening[0]?.lowest?.minutesAfter).toBe(9 * 60 + 26)
  })

  it('次の注射がまだなければ、記録の最後までの最低値にする', () => {
    expect(d25?.morning[0]?.lowest).toMatchObject({ reading: { value: 310 }, untilNext: false })
  })

  it('食べたものは、食事の記録がある時刻を順にすべて並べる。メモだけの時刻やインスリンだけの時刻は入れない', () => {
    expect(d24?.meals.map((n) => n.time)).toStrictEqual(['07:55', '18:10'])
    expect(d25?.meals).toStrictEqual([])
  })
})

describe('doseDays の境目', () => {
  it(`最低は、打って${LOWEST_FROM_MINUTES}分後ちょうどの記録を含み、59分後は含まない`, () => {
    const inj = note('2020-11-20', '08:00', insulin(4))
    expect(dayOf([autoReading('2020-11-20', '09:00', 100)], [inj])?.morning[0]?.lowest?.minutesAfter).toBe(60)
    expect(dayOf([autoReading('2020-11-20', '08:59', 100)], [inj])?.morning[0]?.lowest).toBeUndefined()
  })

  it(`食事は、注射の${MEAL_LOOKBACK_MINUTES}分前ちょうどまで含み、181分前は含まない`, () => {
    const inj = note('2020-11-20', '11:00', insulin(4))
    expect(dayOf([], [note('2020-11-20', '08:00', meal(5)), inj])?.morning[0]?.mealsBefore).toStrictEqual([
      { date: '2020-11-20', time: '08:00', minutesBefore: 180 },
    ])
    expect(dayOf([], [note('2020-11-20', '07:59', meal(5)), inj])?.morning[0]?.mealsBefore).toStrictEqual([])
  })

  it('前の注射より前の食事は、次の回の食事にしない', () => {
    const notes = [
      note('2020-11-20', '15:00', meal(5)),
      note('2020-11-20', '15:30', insulin(4)),
      note('2020-11-20', '16:00', insulin(4)),
    ]
    const evening = dayOf([], notes)?.evening
    expect(evening?.[0]?.mealsBefore.map((m) => m.time)).toStrictEqual(['15:00'])
    expect(evening?.[1]?.mealsBefore).toStrictEqual([])
  })

  it('前の注射と同じ時刻の食事は前の注射の回に入り、次の回には入れない', () => {
    // 15:30 の食事は 15:30 の注射の0分前。16:00 の回は 15:31 からの食事だけ → 15:45 だけ（15分前）
    const notes = [
      note('2020-11-20', '15:30', { ...meal(5), ...insulin(4) }),
      note('2020-11-20', '15:45', meal(5)),
      note('2020-11-20', '16:00', insulin(4)),
    ]
    const evening = dayOf([], notes)?.evening
    expect(evening?.[0]?.mealsBefore).toStrictEqual([{ date: '2020-11-20', time: '15:30', minutesBefore: 0 }])
    expect(evening?.[1]?.mealsBefore).toStrictEqual([{ date: '2020-11-20', time: '15:45', minutesBefore: 15 }])
  })

  it('メモの並びが時刻の順でなくても、注射前の食事は古い順に並べ、食前は最初の食事の前の値にする', () => {
    // 食前 = 最初の食事 08:00 以前15分以内 → 07:50 の 280（08:20 の 300 は 2つ目の食事 08:30 の前の値）
    const notes = [
      note('2020-11-20', '08:30', meal(10)),
      note('2020-11-20', '09:00', insulin(4)),
      note('2020-11-20', '08:00', meal(5)),
    ]
    const inj = dayOf([autoReading('2020-11-20', '07:50', 280), autoReading('2020-11-20', '08:20', 300)], notes)
      ?.morning[0]
    expect(inj?.mealsBefore.map((m) => `${m.time} ${m.minutesBefore}`)).toStrictEqual(['08:00 60', '08:30 30'])
    expect(inj?.beforeMeal?.value).toBe(280)
  })

  it('注射の時刻ちょうどの食事は注射前の食事に入る（0分前）。同じ時刻の食事は1つにする', () => {
    const notes = [
      note('2020-11-20', '08:00', meal(5)),
      note('2020-11-20', '08:00', meal(10)),
      note('2020-11-20', '08:30', { ...meal(10), ...insulin(4) }),
    ]
    expect(dayOf([], notes)?.morning[0]?.mealsBefore).toStrictEqual([
      { date: '2020-11-20', time: '08:00', minutesBefore: 30 },
      { date: '2020-11-20', time: '08:30', minutesBefore: 0 },
    ])
  })

  it('0時を過ぎた注射では、前の日の食事も注射前の食事に入る', () => {
    // 11/20 00:30 − 11/19 23:50 = 40分前
    const notes = [note('2020-11-19', '23:50', meal(5)), note('2020-11-20', '00:30', insulin(4))]
    expect(dayOf([], notes)?.morning[0]?.mealsBefore).toStrictEqual([
      { date: '2020-11-19', time: '23:50', minutesBefore: 40 },
    ])
  })

  it(`打つ前・食前は、その時刻の${BEFORE_MINUTES}分前ちょうどの自動記録を含み、16分前は含まない`, () => {
    const inj = note('2020-11-20', '08:15', insulin(4))
    expect(dayOf([autoReading('2020-11-20', '08:00', 300)], [inj])?.morning[0]?.before?.value).toBe(300)
    expect(dayOf([autoReading('2020-11-20', '07:59', 300)], [inj])?.morning[0]?.before).toBeUndefined()
  })

  it('打つ前・食前にはスキャンを使わない（15分ごとの自動記録だけ）', () => {
    // 08:10 のスキャン 250 のほうが新しいが、打つ前・食前は 08:00 の自動記録 300
    const notes = [note('2020-11-20', '08:12', meal(5)), note('2020-11-20', '08:15', insulin(4))]
    const inj = dayOf([autoReading('2020-11-20', '08:00', 300), reading('2020-11-20', '08:10', 250)], notes)?.morning[0]
    expect(inj?.before?.value).toBe(300)
    expect(inj?.beforeMeal?.value).toBe(300)
  })

  it('注射がなく食事だけの日も行を出す', () => {
    const lunch = note('2020-11-20', '12:00', meal(5))
    expect(dayOf([], [lunch])).toStrictEqual({ date: '2020-11-20', morning: [], evening: [], meals: [lunch] })
  })

  it('14:59 は朝、15:00 は夜', () => {
    const notes = [note('2020-11-20', '14:59', insulin(4)), note('2020-11-20', '15:00', insulin(4))]
    const d = dayOf([], notes)
    expect(d?.morning.map((i) => i.time)).toStrictEqual(['14:59'])
    expect(d?.evening.map((i) => i.time)).toStrictEqual(['15:00'])
  })
})

describe('書き方', () => {
  it('formatElapsed: 注射からの経過を「+時:分」で書く', () => {
    expect(formatElapsed(607)).toBe('+10:07')
    expect(formatElapsed(60)).toBe('+1:00')
    expect(formatElapsed(0)).toBe('+0:00')
  })

  it('注射前の食事は、注射の何分前か（0分なら同時刻）を添える', () => {
    expect(ja.doses.mealBefore('08:40', 9)).toBe('08:40（9分前）')
    expect(ja.doses.mealBefore('08:40', 60)).toBe('08:40（1時間前）')
    expect(ja.doses.mealBefore('08:40', 63)).toBe('08:40（1時間3分前）')
    expect(ja.doses.mealBefore('08:40', 0)).toBe('08:40（同時刻）')
  })

  it('formatWhen: 同じ日は時刻だけ、前日は「前日」、翌日は「翌」、ほかは月/日を添える（月の変わり目も）', () => {
    expect(when('2020-11-24', '16:42', '2020-11-24')).toBe('16:42')
    expect(when('2020-11-19', '23:50', '2020-11-20')).toBe('前日23:50')
    expect(when('2020-11-30', '23:50', '2020-12-01')).toBe('前日23:50')
    expect(when('2020-11-18', '23:50', '2020-11-20')).toBe('11/18 23:50')
    expect(when('2020-11-13', '05:12', '2020-11-12')).toBe('翌05:12')
    expect(when('2020-12-01', '05:12', '2020-11-30')).toBe('翌05:12')
    expect(when('2020-11-16', '05:12', '2020-11-14')).toBe('11/16 05:12')
  })

  it('単位は「5単位」と書き、両方の欄にあれば並べて足さない。数がなければ「インスリン」（U とは書かない）', () => {
    expect(ja.doses.units([5])).toBe('5単位')
    expect(ja.doses.units([2.5])).toBe('2.5単位')
    expect(ja.doses.units([5, 1])).toBe('5単位・1単位')
    expect(ja.doses.units([])).toBe('インスリン')
  })
})
