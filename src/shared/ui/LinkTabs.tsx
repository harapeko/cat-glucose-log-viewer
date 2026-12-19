import { css, cx } from 'hono/css'

const groupClass = css`
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: var(--line);
`
const tabClass = css`
  padding: 4px 12px;
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
  font-size: 14px;
`
const activeClass = css`
  background: var(--surface);
  font-weight: 700;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
`

type Props<T extends number> = {
  /** 読み上げ用の名前（例: 期間） */
  label: string
  options: readonly T[]
  /** 選んでいる値。どれも選んでいなければ undefined */
  current: T | undefined
  hrefFor: (value: T) => string
  text: (value: T) => string
  /** 後ろに足すタブ（値で表せないもの） */
  extra?: { text: string; href: string; selected: boolean }
}

/** URL を切り替える、横並びのタブ */
export const LinkTabs = <T extends number>({ label, options, current, hrefFor, text, extra }: Props<T>) => (
  <div class={groupClass} role="group" aria-label={label}>
    {options.map((value) => (
      <Tab href={hrefFor(value)} selected={value === current} text={text(value)} />
    ))}
    {extra && <Tab {...extra} />}
  </div>
)

const Tab = ({ href, selected, text }: { href: string; selected: boolean; text: string }) => (
  <a href={href} aria-current={selected ? 'true' : undefined} class={selected ? cx(tabClass, activeClass) : tabClass}>
    {text}
  </a>
)
