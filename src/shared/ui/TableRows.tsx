import type { Child } from 'hono/jsx'

type Props = { head: readonly string[]; rows: readonly (readonly Child[])[] }

/** 表の見出し行と本文の行（table の中身）。見た目は、使う側の table に付ける */
export const TableRows = ({ head, rows }: Props) => (
  <>
    <thead>
      <tr>
        {head.map((cell) => (
          <th scope="col">{cell}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr>
          {row.map((cell) => (
            <td>{cell}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </>
)
