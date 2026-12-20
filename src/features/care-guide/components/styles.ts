import { css } from 'hono/css'

// ケアガイドの画面で共通に使う見た目。色は theme.ts の CSS 変数だけを使う。

/** 読みやすい行の長さに抑えた本文の幅（スマホでは画面の幅いっぱい） */
export const readableClass = css`
  max-width: 760px;
  min-width: 0;
`
export const stackClass = css`
  display: grid;
  gap: var(--section-gap);
  @media print {
    gap: 8px;
  }
`
export const listClass = css`
  margin: 0;
  padding-left: 1.3em;
  overflow-wrap: anywhere;
  & > li + li {
    margin-top: 6px;
  }
`
export const paragraphClass = css`
  margin: 0;
  overflow-wrap: anywhere;
`
export const mutedClass = css`
  margin: 0;
  color: var(--muted);
  font-size: 13px;
`
