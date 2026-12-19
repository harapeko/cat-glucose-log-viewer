import { useDictionary } from '../../shared/i18n/useDictionary'
import { noteText } from '../../shared/readings/note'
import type { Note } from '../../shared/readings/types'
import { timeInWindow } from './label'
import type { DayWindow } from './window'

type Props = {
  notes: readonly Note[]
  /** 値のない記録の横の位置 */
  xOf: (note: Note) => number
  /** グラフの下の端と上の端 */
  y0: number
  y1: number
  range: DayWindow
}

/** 値のない記録（インスリン・食事・メモ）の時刻の印。縦の点線と、上の端の輪。内容は輪の説明（title）に出す */
export const NoteMarks = ({ notes, xOf, y0, y1, range }: Props) => {
  const dictionary = useDictionary()
  return (
    <>
      {notes.map((n) => {
        const x = xOf(n)
        return (
          <g data-note-mark>
            <line x1={x} x2={x} y1={y1} y2={y0} stroke="var(--accent)" stroke-width="1" stroke-dasharray="2 3" />
            <circle cx={x} cy={y1} r="5" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5">
              <title>{`${timeInWindow(n, range, dictionary)}  ${noteText(n, dictionary)}`}</title>
            </circle>
          </g>
        )
      })}
    </>
  )
}
