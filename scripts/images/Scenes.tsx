// アイキャッチ画像の絵。サイトと同じ猫と野原を、大きいドットで描く
import type { Child } from 'hono/jsx'
import { DOWNLOAD_IMAGE, SITE_IMAGE } from '../../src/first-page/images'
import { Cloud } from '../../src/shared/cats/Banners'
import { Boxed, Face, Item, Part, Sitting, Sleeping } from '../../src/shared/cats/Cat'
import { FISH, FLOWER, HEART, PAPER, YARN } from '../../src/shared/cats/items'
import { colorPaths, grid } from '../../src/shared/cats/pixels'
import { LEGS_A, WALK } from '../../src/shared/cats/shapes'
import { IDEAL_NADIR, TARGET_RANGE } from '../../src/shared/readings/bands'

/** 1ドットの大きさ（px）。SNS で半分以下に縮んでも、猫の顔が分かる */
const DOT = 8
/** 絵の大きさと、丘・草地の始まる高さ（ドット） */
export const LAND = { width: SITE_IMAGE.width / DOT, height: SITE_IMAGE.height / DOT, hill: 55, grass: 65 }

const hillTop = (x: number) => Math.floor(LAND.hill + 4 * Math.sin(x / 17) + 2 * Math.sin(x / 7.3 + 1))
const hill = `M0 ${LAND.height}${Array.from({ length: LAND.width }, (_, x) => `V${hillTop(x)}h1`).join('')}V${LAND.height}z`
const tufts = Array.from({ length: LAND.width / 6 }, (_, i) => `M${i * 6} ${LAND.grass + 1}h2v1h-2z`).join('')

/** 空と丘と草地 */
export const Landscape = () => (
  <>
    <Cloud x={4} y={2} />
    <Cloud x={130} y={3} />
    <Cloud x={131} y={31} />
    <Cloud x={8} y={33} />
    <path fill="#dcedd3" d={hill} />
    <rect y={LAND.grass} width={LAND.width} height={LAND.height} fill="var(--grass)" />
    <path fill="var(--grass-dark)" d={`M0 ${LAND.grass}h${LAND.width}v1h-${LAND.width}z${tufts}`} />
    {[4, 37, 66, 98, 118, 144].map((x, i) => (
      <Item rows={FLOWER} x={x} y={i % 2 ? 73 : 70} />
    ))}
  </>
)

type BoxProps = { x: number; y: number; width: number; height: number }

/** 血糖値の線（作り物の形）。下がって、まん中の少しあとでいちばん低くなり、また上がる */
const valueAt = (t: number) => 190 + 95 * Math.cos(t * Math.PI * 2 - 0.5) * (1 - 0.25 * t)
/** グラフのいちばん上の値。目標の範囲より上も少し見せる */
const TOP_VALUE = 350

/** いちばん低い所に付ける印 */
const LOWEST = grid(`
.BBB.
BWWWB
BWWWB
BWWWB
.BBB.
`)

/** 目安の帯と、ドットの線だけのグラフ。記録と取り違えないよう、数字は書かない */
const Chart = ({ x, y, width, height, lowest = false }: BoxProps & { lowest?: boolean }) => {
  const yOf = (value: number) => y + Math.round(height * (1 - value / TOP_VALUE))
  const ys = Array.from({ length: width }, (_, i) => yOf(valueAt(i / width)))
  const line = ys.map((dot, i) => {
    const before = ys[i - 1] ?? dot
    return `M${x + i} ${Math.min(dot, before)}h1v${Math.abs(dot - before) + 1}h-1z`
  })
  const bottom = Math.max(...ys)
  const middle = Math.round((ys.indexOf(bottom) + ys.lastIndexOf(bottom)) / 2)
  const band = ({ low, high }: { low: number; high: number }, fill: string) => (
    <rect x={x} y={yOf(high)} width={width} height={yOf(low) - yOf(high)} fill={fill} />
  )
  return (
    <>
      <rect x={x} y={y} width={width} height={height} fill="#ffffff" />
      {band(TARGET_RANGE, 'var(--target-fill)')}
      {band(IDEAL_NADIR, 'var(--ideal-fill)')}
      <path fill="var(--pattern-line)" d={line.join('')} />
      {lowest && (
        <g transform={`translate(${x + middle - 2} ${bottom - 2})`}>
          {colorPaths(LOWEST, { B: 'var(--pattern-line)', W: '#ffffff' }).map(({ color, d }) => (
            <path fill={color} d={d} />
          ))}
        </g>
      )}
    </>
  )
}

/** 野原に立てたグラフの板 */
const Board = ({ x, y, width, height, lowest = false }: BoxProps & { lowest?: boolean }) => (
  <>
    <path fill="var(--outline)" d={`M${x + 6} ${y}h2v${height + 8}h-2zM${x + width - 8} ${y}h2v${height + 8}h-2z`} />
    <path
      fill="var(--outline)"
      d={`M${x + 1} ${y}h${width - 2}v${height}h-${width - 2}zM${x} ${y + 1}h${width}v${height - 2}h-${width}z`}
    />
    <Chart x={x + 1} y={y + 1} width={width - 2} height={height - 2} lowest={lowest} />
  </>
)

/** 体に付けるセンサー。どの製品とも決めない、まるいだけの形 */
const SENSOR = grid(`
.KKK.
KWWWK
KWwWK
KWWWK
.KKK.
`)

const Phone = ({ x, y }: { x: number; y: number }) => (
  <>
    <path fill="var(--outline)" d={`M${x + 1} ${y}h22v38h-22zM${x} ${y + 1}h24v36h-24z`} />
    <Chart x={x + 2} y={y + 4} width={20} height={28} />
    <rect x={x + 10} y={y + 34} width={4} height={1} fill="#ffffff" />
  </>
)

/** 開いたパソコン。画面に、下向きの矢印（ダウンロード）と受け皿を出す */
const Laptop = ({ x, y }: { x: number; y: number }) => (
  <>
    <path fill="var(--outline)" d={`M${x + 4} ${y}h34v24h-34zM${x + 3} ${y + 1}h36v22h-36z`} />
    <rect x={x + 5} y={y + 2} width={32} height={19} fill="#ffffff" />
    <path
      fill="var(--pattern-line)"
      d={`M${x + 19} ${y + 4}h4v6h3v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h3zM${x + 12} ${y + 14}h2v3h14v-3h2v5h-18z`}
    />
    <path fill="var(--outline)" d={`M${x + 1} ${y + 24}h40v1h1v3h-42v-3h1z`} />
    <path fill="var(--line)" d={`M${x + 2} ${y + 25}h38v1h-38z`} />
  </>
)

/** 印刷した記録。グラフの下に、文字の代わりの線を引く */
const Print = ({ x, y }: { x: number; y: number }) => (
  <>
    <rect x={x} y={y} width={36} height={30} fill="var(--outline)" />
    <rect x={x + 1} y={y + 1} width={34} height={28} fill="#ffffff" />
    <path
      fill="var(--line)"
      d={`M${x + 4} ${y + 3}h14v1h-14zM${x + 4} ${y + 23}h28v1h-28zM${x + 4} ${y + 26}h20v1h-20z`}
    />
    <Chart x={x + 4} y={y + 6} width={28} height={15} />
  </>
)

/** 背中にセンサーを付けて歩く猫。ほかの猫の2倍の大きさで描く */
const CatWithSensor = ({ x, y }: { x: number; y: number }) => (
  <>
    <g transform={`translate(${x} ${y}) scale(2)`}>
      <Part rows={WALK} cat="chatora" y={4} />
      <Part rows={LEGS_A} cat="chatora" y={14} />
      <Face cat="chatora" x={10} />
    </g>
    <Item rows={SENSOR} x={x + 11} y={y + 18} />
  </>
)

/**
 * 画像ごとの、猫と物の置き方。名前は images.ts の eyeCatch と同じ。
 * Slack などはまん中を正方形に切り取るので、主な絵は x が 36〜114 の間に置く
 */
export const SCENES: Readonly<Record<string, Child>> = {
  [SITE_IMAGE.name]: (
    <>
      <Sleeping cat="saba" x={8} y={63} />
      <Sitting cat="chatora" x={37} y={55} />
      <Board x={54} y={41} width={42} height={23} />
      <Sitting cat="cream" x={97} y={55} smile />
      <Item rows={HEART} x={103} y={50} />
      <Boxed cat="hachiware" x={122} y={53} />
    </>
  ),
  gitHub: (
    <>
      <Sleeping cat="saba" x={8} y={63} />
      <Sitting cat="chatora" x={37} y={55} />
      <Board x={54} y={37} width={42} height={27} />
      <Sitting cat="cream" x={97} y={55} smile />
      <Item rows={HEART} x={103} y={50} />
      <Boxed cat="hachiware" x={122} y={53} />
    </>
  ),
  [DOWNLOAD_IMAGE.name]: (
    <>
      <Sleeping cat="mike" x={8} y={63} />
      <Sitting cat="kuro" x={36} y={55} />
      <Laptop x={54} y={43} />
      <Sitting cat="chatora" x={97} y={55} smile />
      <Item rows={PAPER} x={122} y={62} />
      <Item rows={YARN} x={136} y={66} />
    </>
  ),
  curve: (
    <>
      <Item rows={YARN} x={13} y={65} />
      <Sitting cat="siam" x={37} y={55} />
      <Board x={54} y={33} width={42} height={30} lowest />
      <Sitting cat="mike" x={97} y={55} />
      <Item rows={FISH} x={123} y={66} />
    </>
  ),
  libre: (
    <>
      <Item rows={YARN} x={12} y={65} />
      <CatWithSensor x={36} y={35} />
      <Phone x={88} y={32} />
      <Sleeping cat="kuro" x={120} y={62} />
    </>
  ),
  glucose: (
    <>
      <Item rows={YARN} x={12} y={65} />
      <Boxed cat="chatora" x={36} y={53} />
      <Print x={58} y={42} />
      <Sitting cat="saba" x={96} y={55} />
      <Sleeping cat="shiro" x={120} y={62} />
    </>
  ),
}
