import { css } from 'hono/css'

/** 主な操作のボタン（DEMO・置き換える） */
export const primaryButtonClass = css`
  padding: 6px 16px;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--accent);
  color: var(--surface);
  font: inherit;
  cursor: pointer;
`

/** ほかの操作のボタン（やめる・全部消す） */
export const secondaryButtonClass = css`
  padding: 6px 16px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  cursor: pointer;
`
