// 値のない記録（インスリン・食事・メモ）を1行の文にする。書き方とつなぎ方は辞書から取る。
import type { Dictionary } from '../i18n/dictionary'
import type { Note } from './types'

/**
 * 同じ日時の記録を、インスリン・食事・メモの順に1行にする（日本語なら「インスリン5単位／食事30g／缶詰」）。
 * インスリンの単位と食事の量は記録の順に並べ、足さない。食事とメモは組み合わせない。
 * 記録があれば、数や量を入れていなくても書く（「食事」）
 */
export const noteText = (note: Note, dictionary: Dictionary): string => {
  const { insulin, meal, join } = dictionary.note
  return join([
    ...(note.insulin.length > 0 ? [insulin(note.insulin.flatMap((record) => record.units))] : []),
    ...(note.meals.length > 0 ? [meal(note.meals.flatMap((record) => record.amounts))] : []),
    ...note.memos,
  ])
}
