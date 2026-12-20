import { css, cx } from 'hono/css'
import type { Child } from 'hono/jsx'
import { Scene } from '../../shared/cats/Pictures'
import { useDictionary } from '../../shared/i18n/useDictionary'
import type { LibreProblem } from '../../shared/libre/export'
import type { Records } from '../../shared/store/records'
import { secondaryButtonClass } from '../../shared/ui/buttons'
import { Card } from '../../shared/ui/Card'
import { DemoButton } from '../demo/DemoButton'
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
  & p + p {
    margin-top: 8px;
  }
`
/**
 * ファイルを選ぶボタン（ブラウザが出すもの）を、主な操作のボタンと同じ見た目にする。
 * Safari はこのボタンの外の余白を読まず、影の縁だと隣の文字に付くので、線を引いて四隅を切る
 */
const fileClass = css`
  max-width: 100%;
  font: inherit;
  &::file-selector-button {
    margin: 0 10px 0 0;
    padding: 6px 16px 10px;
    border: 2px solid var(--outline);
    border-radius: 0;
    background: linear-gradient(var(--button-shade) 0 0) 0 100% / 100% 4px no-repeat var(--button);
    clip-path: polygon(
      2px 0,
      calc(100% - 2px) 0,
      calc(100% - 2px) 2px,
      100% 2px,
      100% calc(100% - 2px),
      calc(100% - 2px) calc(100% - 2px),
      calc(100% - 2px) 100%,
      2px 100%,
      2px calc(100% - 2px),
      0 calc(100% - 2px),
      0 2px,
      2px 2px
    );
    color: var(--ink);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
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
const childrenClass = css`
  margin-top: 12px;
  & p {
    margin: 0;
  }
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
  border: 2px solid var(--band-hypo);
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
  /** カードの見出し（ページの見出しがないトップだけ） */
  title?: string
  /** 今の記録の状態を伝える文（トップだけ） */
  status?: string
  /** 読み込めなかった理由 */
  error?: ImportError | undefined
  /** 今の記録。CSV を残してあれば「全部消す」を、読めた記録がなければ DEMO のボタンを出す */
  records: Records['kind']
  /** カードのいちばん下に足すもの */
  children?: Child
}

/** CSV を選んで読み込むカード。読み込む画面と、記録がないときのトップに出す。選ぶとすぐに、このタブの中で読み込む（src/page/viewer.ts） */
export const ImportCard = ({ title, status, error, records, children }: Props) => {
  const t = useDictionary().importCsv
  return (
    <Card {...(title === undefined ? {} : { title })}>
      <div class={introClass}>
        <div>
          {status && <p>{status}</p>}
          <p>{t.lead}</p>
        </div>
        <Scene name="load" scale={2} />
      </div>
      <form method="post" action={IMPORT_PATH} enctype="multipart/form-data" class="no-print">
        <label>
          {t.file} <input type="file" name="csv" accept=".csv,text/csv" required class={fileClass} />
        </label>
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
      {children && <div class={childrenClass}>{children}</div>}
    </Card>
  )
}
