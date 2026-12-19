import { css } from 'hono/css'
import { TableRows } from '../../../shared/ui/TableRows'
import type { Citation } from '../citations'
import type { Table } from '../model'
import { CiteMarks } from './LineText'

// スマホでは表だけを横にスクロールさせ、ページ全体は横にはみ出させない
const scrollClass = css`
  max-width: 100%;
  margin-top: 12px;
  overflow-x: auto;
`
const tableClass = css`
  width: 100%;
  font-size: 14px;
  & caption {
    margin-bottom: 4px;
    font-weight: 700;
    text-align: left;
  }
  & th,
  & td {
    padding: 6px 8px;
    border-bottom: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
  }
  & th {
    color: var(--muted);
    font-size: 13px;
    white-space: nowrap;
  }
`

/** 記事の表。表の出典は見出しの横に番号で出す */
export const GuideTable = ({ table, citations }: { table: Table; citations: readonly Citation[] }) => (
  <div class={scrollClass} data-scroll-table="" role="group" aria-label={table.caption}>
    <table class={tableClass}>
      <caption>
        {table.caption}
        <CiteMarks refs={table.refs} citations={citations} />
      </caption>
      <TableRows head={table.head} rows={table.rows} />
    </table>
  </div>
)
