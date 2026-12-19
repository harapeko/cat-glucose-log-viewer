import { coatColors, type CatName, withMarkings } from './coats'
import { BOX, ITEM_COLORS, Z, Z_SMALL } from './items'
import { blinkClass, firstClass, floatClass, secondClass } from './motion'
import { colorPaths, type Grid, type Palette } from './pixels'
import { BLINK, BODY, FACE, LOAF, PAW, SLEEPING, SMILE, TAIL_DOWN, TAIL_UP } from './shapes'

// 猫と物の部品。どれも <svg> の中で使い、x・y はドットで数える。

type Place = { x?: number; y?: number }
type CatProps = Place & { cat: CatName; delay?: number }

const Pixels = ({ rows, colors, x = 0, y = 0 }: Place & { rows: Grid; colors: Palette }) => (
  <g transform={`translate(${x} ${y})`}>
    {colorPaths(rows, colors).map(({ color, d }) => (
      <path fill={color} d={d} />
    ))}
  </g>
)

/** 猫のまわりの物 */
export const Item = ({ rows, ...place }: Place & { rows: Grid }) => (
  <Pixels rows={rows} colors={ITEM_COLORS} {...place} />
)

/** 猫の体の一部 */
export const Part = ({ rows, cat, ...place }: Place & { rows: Grid; cat: CatName }) => (
  <Pixels rows={rows} colors={coatColors(cat)} {...place} />
)

/** 顔（14×11）。ときどきまばたきする */
export const Face = ({ cat, delay = 0, smile = false, ...place }: CatProps & { smile?: boolean }) => (
  <>
    <Part rows={withMarkings(smile ? SMILE : FACE, cat)} cat={cat} {...place} />
    {!smile && (
      <g class={blinkClass(delay)}>
        <Part rows={withMarkings(BLINK, cat)} cat={cat} {...place} />
      </g>
    )}
  </>
)

/** 座っている猫（16×16）。しっぽを振る */
export const Sitting = ({ cat, x = 0, y = 0, delay = 0, smile = false }: CatProps & { smile?: boolean }) => (
  <>
    <g class={firstClass(1.6, delay)}>
      <Part rows={TAIL_UP} cat={cat} x={x + 12} y={y + 9} />
    </g>
    <g class={secondClass(1.6, delay)}>
      <Part rows={TAIL_DOWN} cat={cat} x={x + 12} y={y + 9} />
    </g>
    <Part rows={BODY} cat={cat} x={x} y={y + 10} />
    <Face cat={cat} x={x} y={y} delay={delay} smile={smile} />
  </>
)

/** 寝ている猫（20×11）。寝息は右上に 7 ドットはみ出す */
export const Sleeping = ({ cat, x = 0, y = 0, delay = 0 }: CatProps) => (
  <>
    <Part rows={LOAF} cat={cat} x={x + 2} y={y + 4} />
    <Part rows={withMarkings(SLEEPING, cat)} cat={cat} x={x} y={y} />
    <g class={floatClass(delay)}>
      <Item rows={Z_SMALL} x={x + 15} y={y - 1} />
      <Item rows={Z} x={x + 19} y={y - 6} />
    </g>
  </>
)

/** 箱に入った猫（20×18） */
export const Boxed = ({ cat, x = 0, y = 0, delay = 0 }: CatProps) => (
  <>
    <Face cat={cat} x={x + 3} y={y} delay={delay} />
    <Item rows={BOX} x={x} y={y + 9} />
    <Part rows={PAW} cat={cat} x={x + 3} y={y + 8} />
    <Part rows={PAW} cat={cat} x={x + 13} y={y + 8} />
  </>
)
