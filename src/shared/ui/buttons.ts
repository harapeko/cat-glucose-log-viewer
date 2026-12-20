import { css } from 'hono/css'

// 押せる所は、猫の絵と同じドットの縁で囲む（--dot-edge）。
// 透明な border は、色を決めた配色（強制カラー）で影が消えたときに縁として見える。

/** 主な操作のボタン（DEMO・置き換える）。下の段の濃い色は、毛のしまの色 */
export const primaryButtonClass = css`
  margin: 2px;
  padding: 6px 16px 10px;
  border: 1px solid transparent;
  border-radius: 0;
  background: linear-gradient(var(--button-shade) 0 0) 0 100% / 100% 4px no-repeat border-box var(--button);
  box-shadow: var(--dot-edge);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  &:hover {
    background-color: var(--notice);
  }
`

/** ほかの操作のボタンとリンク（やめる・全部消す・次の日） */
export const secondaryButtonClass = css`
  display: inline-block;
  margin: 2px;
  padding: 4px 12px;
  border: 1px solid transparent;
  border-radius: 0;
  background: var(--surface);
  box-shadow: var(--dot-edge);
  color: var(--ink);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  &:hover {
    background: var(--notice);
  }
`

/** 操作の列に並べる、小さめのボタンとリンク */
export const smallButtonClass = css`
  ${secondaryButtonClass}
  padding: 3px 10px;
  font-size: 14px;
`

/** 日付の欄 */
export const dateInputClass = css`
  min-width: 0;
  margin: 2px;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: 0;
  background: var(--surface);
  box-shadow: var(--dot-edge);
  color: var(--ink);
  font: inherit;
  font-size: 14px;
`
