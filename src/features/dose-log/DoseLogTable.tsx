import { css } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Injections, Lowests, Meals } from './DoseLogCells'
import type { DoseDay } from './doseLog'

// スマホでは表だけを横にスクロールさせる。印刷ではスクロールできないので付けない
const scrollClass = css`
  @media screen {
    max-width: 100%;
    overflow-x: auto;
  }
`
const tableClass = css`
  width: 100%;
  min-width: 640px;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  & th,
  & td {
    padding: 4px 6px;
    border: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  & th {
    color: var(--muted);
    font-size: 12px;
    font-weight: 400;
  }
  & ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  & li + li {
    margin-top: 4px;
  }
  & tbody tr:nth-child(even) td {
    background: var(--surface-muted, rgba(0, 0, 0, 0.025));
  }
  & .head {
    font-size: 14px;
  }
  & .sub {
    color: var(--muted);
    font-size: 12px;
  }
  & .sub strong {
    color: var(--ink);
  }
  & .indent {
    padding-left: 1em;
  }
  & .low {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.1;
  }
  & th.morning,
  & th.evening {
    background: var(--surface-muted, rgba(0, 0, 0, 0.04));
  }
  @media print {
    min-width: 0;
    & tr {
      break-inside: avoid;
    }
    font-size: 10.5px;
    & th,
    & td {
      padding: 2px 4px;
    }
    & .head {
      font-size: 11px;
    }
    & .sub {
      font-size: 10px;
    }
    & .low {
      font-size: 15px;
    }
  }
`

// 列の幅はクラスで付ける（style 属性は CSP で止まる）
const COLUMN_WIDTHS = [11, 21, 12, 21, 12, 23] as const
const columnClasses = COLUMN_WIDTHS.map(
  (width) => css`
    width: ${width}%;
  `,
)

type Props = { days: readonly DoseDay[] }

/** 投与と食事の記録の表（1日1行・最低値を独立させた6列） */
export const DoseLogTable = ({ days }: Props) => {
  const dictionary = useDictionary()
  const t = dictionary.doses
  return (
    <div class={scrollClass} data-scroll-table="" role="group" aria-label={t.title}>
      <table class={tableClass} aria-label={t.title}>
        <colgroup>
          {columnClasses.map((className) => (
            <col class={className} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">{t.head.day}</th>
            <th scope="col" class="morning">
              {t.head.morning}
            </th>
            <th scope="col" class="morning">
              {t.head.morningLow}
            </th>
            <th scope="col" class="evening">
              {t.head.evening}
            </th>
            <th scope="col" class="evening">
              {t.head.eveningLow}
            </th>
            <th scope="col">{t.head.meals}</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr>
              <td>{dictionary.dates.dayWithoutYear(day.date)}</td>
              <td>
                <Injections list={day.morning} />
              </td>
              <td>
                <Lowests list={day.morning} />
              </td>
              <td>
                <Injections list={day.evening} />
              </td>
              <td>
                <Lowests list={day.evening} />
              </td>
              <td>
                <Meals list={day.meals} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
