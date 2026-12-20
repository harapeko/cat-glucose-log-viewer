import { css, cx } from 'hono/css'
import { useDictionary } from '../../shared/i18n/useDictionary'
import { Card } from '../../shared/ui/Card'
import { TableRows } from '../../shared/ui/TableRows'
import { EXAMPLES_ID } from './paths'

const wrapClass = css`
  margin-top: var(--section-gap);
`
const leadClass = css`
  margin: 0 0 12px;
`
// スマホの幅でも横にスクロールしないよう、見出しと入力例だけを折り返す（「インスリン1単位」などの途中では切らない）
const tableClass = css`
  width: 100%;
  max-width: 640px;
  border-collapse: collapse;
  font-size: 14px;
  & th,
  & td {
    padding: 6px 12px 6px 0;
    border-bottom: 1px solid var(--line);
    text-align: left;
    vertical-align: top;
  }
  & th {
    color: var(--muted);
    font-size: 13px;
    font-weight: 400;
  }
  & td:first-child,
  & td:last-child {
    white-space: nowrap;
  }
  & td:last-child {
    padding-right: 0;
  }
`
const notesClass = css`
  margin: 16px 0 0;
  padding-left: 1.4em;
  & li + li {
    margin-top: 6px;
  }
`

/** リブレのアプリで食事・インスリン・メモを入力する例と、このサイトでの表示 */
export const InputExamples = () => {
  const t = useDictionary().importCsv.examples
  return (
    <div class={cx(wrapClass, 'no-print')}>
      <Card title={t.title} titleId={EXAMPLES_ID}>
        <p class={leadClass}>{t.lead}</p>
        <table class={tableClass}>
          <TableRows head={t.head} rows={t.rows} />
        </table>
        <ul class={notesClass}>
          {t.notes.map((note) => (
            <li>{note}</li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
