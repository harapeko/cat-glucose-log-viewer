import { css, cx } from 'hono/css'
import { Scene } from '../../shared/cats/Pictures'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { LibreProblem } from '../../shared/libre/export'
import type { Records } from '../../shared/store/records'
import { primaryButtonClass, secondaryButtonClass } from '../../shared/ui/buttons'
import { Card } from '../../shared/ui/Card'
import { PageHeader } from '../../shared/ui/PageHeader'
import { DemoButton } from '../demo/DemoButton'
import { DownloadSteps } from './DownloadSteps'
import { CLEAR_PATH, IMPORT_PATH } from './paths'

const introClass = css`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
  & p {
    margin: 0;
  }
`
const formClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
`
const noteClass = css`
  margin: 16px 0 0;
  color: var(--muted);
  font-size: 13px;
`
const demoClass = css`
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
`
const clearClass = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 16px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  & p {
    margin: 0;
  }
`
const errorClass = css`
  margin: 16px 0 0;
  padding: 10px 14px;
  border: 1px solid var(--band-hypo);
  border-radius: 8px;
  & p,
  & ul {
    margin: 0;
  }
  & ul {
    padding-left: 1.4em;
  }
`

/** 一度に出す読めない理由の数。数千あっても画面が長くなりすぎないように */
const MAX_SHOWN_PROBLEMS = 20

/** 読み込めなかった理由（ファイルがない / 読めない行など） */
export type ImportError = { kind: 'noFile' } | { kind: 'unreadable'; problems: LibreProblem[] }

const ErrorBox = ({ error }: { error: ImportError }) => {
  const t = useDictionary().importCsv
  if (error.kind === 'noFile') {
    return (
      <div class={cx(errorClass, 'no-print')} role="alert">
        <p>{t.noFile}</p>
      </div>
    )
  }
  const shown = error.problems.slice(0, MAX_SHOWN_PROBLEMS)
  const rest = error.problems.length - shown.length
  return (
    <div class={cx(errorClass, 'no-print')} role="alert">
      <p>{t.failed}</p>
      <ul>
        {shown.map((p) => (
          <li>{t.problem(p)}</li>
        ))}
      </ul>
      {rest > 0 && <p>{t.more(rest)}</p>}
    </div>
  )
}

type Props = {
  /** 読み込めなかった理由 */
  error?: ImportError | undefined
  /** 今の記録。CSV を残してあれば「全部消す」を、読めた記録がなければ DEMO のボタンを出す */
  records: Records['kind']
}

/** CSV を選んで読み込む画面。フォームはこのタブの中で処理する */
export const ImportPage = ({ error, records }: Props) => {
  const t = useDictionary().importCsv
  return (
    <>
      <PageHeader title={t.title} />
      <Card>
        <div class={introClass}>
          <p>{t.lead}</p>
          <Scene name="load" scale={2} />
        </div>
        <form method="post" action={IMPORT_PATH} enctype="multipart/form-data" class={cx(formClass, 'no-print')}>
          <label>
            {t.file} <input type="file" name="csv" accept=".csv,text/csv" required />
          </label>
          <button type="submit" class={primaryButtonClass}>
            {t.submit}
          </button>
        </form>
        {error && <ErrorBox error={error} />}
        <p class={noteClass}>{t.storageNote}</p>
        {records !== 'ok' && (
          <div class={demoClass}>
            <DemoButton />
          </div>
        )}
        <div class={clearClass}>
          <p>{t.clearHint}</p>
          {records !== 'none' && (
            <form method="post" action={CLEAR_PATH}>
              <button type="submit" class={secondaryButtonClass}>
                {t.clear}
              </button>
            </form>
          )}
        </div>
      </Card>
      <DownloadSteps />
    </>
  )
}
