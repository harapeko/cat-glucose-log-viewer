import { css } from 'hono/css'
import type { Child } from 'hono/jsx'
import { useDictionary } from '../../shared/i18n/useDictionary'

// LibreView の画面は複製せず、押す所だけが分かる図を描く。中の座標は 240 × 140 で考える。

const figureClass = css`
  display: block;
  width: 100%;
  max-width: 320px;
  height: auto;
  font-family: var(--font);
`

/** 画面の枠 */
const Figure = ({ children }: { children: Child }) => (
  <svg class={figureClass} viewBox="0 0 240 140" aria-hidden="true">
    <rect x="1" y="1" width="238" height="138" rx="8" fill="var(--surface)" stroke="var(--line)" stroke-width="2" />
    <path d="M1 18V9a8 8 0 0 1 8-8h222a8 8 0 0 1 8 8v9z" fill="var(--line)" />
    <circle cx="12" cy="10" r="3" fill="var(--surface)" />
    <circle cx="22" cy="10" r="3" fill="var(--surface)" />
    <circle cx="32" cy="10" r="3" fill="var(--surface)" />
    {children}
  </svg>
)

type ButtonProps = { x: number; y: number; width: number; label: string }

/** 押すボタン */
const Button = ({ x, y, width, label }: ButtonProps) => (
  <>
    <rect x={x} y={y} width={width} height="24" rx="5" fill="var(--accent)" />
    <text x={x + width / 2} y={y + 16} text-anchor="middle" font-size="11" font-weight="700" fill="var(--surface)">
      {label}
    </text>
  </>
)

/** 押す所を指す猫の手（1ドットを2の大きさで描く） */
const Paw = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) scale(2)`} shape-rendering="crispEdges">
    <path fill="#4a3a33" d="M5 0h5v1h2v1h1v1h1v1h1v5h-1v1h-1v1h-1v3h-9v-3h-1v-1h-1v-1h-1v-5h1v-1h1v-1h1v-1h2z" />
    <path fill="#ffffff" d="M5 1h5v1h2v1h1v1h1v5h-1v1h-1v1h-1v3h-7v-3h-1v-1h-1v-1h-1v-5h1v-1h1v-1h2z" />
    <path
      fill="#f59aa5"
      d="M4 2h2v3h-2zM9 2h2v3h-2zM1 5h2v3h-2zM12 5h2v3h-2zM6 6h3v1h1v1h1v2h-1v1h-2v-1h-1v1h-2v-1h-1v-2h1v-1h1z"
    />
  </g>
)

export const LoginFigure = () => {
  const t = useDictionary().importCsv.download
  return (
    <Figure>
      <text x="120" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">
        {t.login.link}
      </text>
      <rect x="60" y="54" width="120" height="14" rx="3" fill="var(--grid)" />
      <rect x="60" y="74" width="120" height="14" rx="3" fill="var(--grid)" />
      <Button x={60} y={96} width={120} label={t.figure.login} />
      <Paw x={158} y={110} />
    </Figure>
  )
}

export const OpenFigure = () => {
  const t = useDictionary().importCsv.download
  return (
    <Figure>
      <Button x={48} y={26} width={184} label={t.figure.download} />
      <path d="M14 82h212M14 102h212M14 122h212" stroke="var(--grid)" stroke-width="2" />
      <path
        d="M14 112q18-30 36-18t34 14 36-22 36-2 34 24 36-12"
        fill="none"
        stroke="var(--muted)"
        stroke-width="2"
        stroke-linecap="round"
      />
      <Paw x={196} y={44} />
    </Figure>
  )
}

export const SaveFigure = () => {
  const t = useDictionary().importCsv.download
  return (
    <Figure>
      <rect x="22" y="34" width="196" height="34" rx="4" fill="var(--bg)" stroke="var(--line)" />
      <rect x="32" y="44" width="14" height="14" rx="2" fill="var(--surface)" stroke="var(--muted)" />
      <path d="M35 51l3 4 6-8" fill="none" stroke="var(--accent)" stroke-width="2.5" />
      <text x="54" y="55" font-size="11" fill="var(--ink)">
        {t.figure.notRobot}
      </text>
      <Button x={60} y={82} width={120} label={t.figure.save} />
      <Paw x={158} y={98} />
    </Figure>
  )
}
