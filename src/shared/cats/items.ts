import { grid, type Palette } from './pixels'

// 猫のまわりに置く物

export const ITEM_COLORS: Palette = {
  K: '#4a3a33',
  W: '#ffffff',
  w: '#f1e7dc',
  G: '#3f8f6b',
  R: '#f08a94',
  r: '#d9606e',
  B: '#8cc3e0',
  b: '#5b9cc2',
  Y: '#f7cf5e',
  N: '#d7a56c',
  n: '#b98450',
  L: '#e9c290',
  D: '#8d7a70',
  F: '#f7b7c6',
  V: '#b7a3dc',
}

/** 毛糸玉 */
export const YARN = grid(`
..KKKKK......
.KRRrRRK.....
KRrRRrRRK....
KrRRrRRrK....
KRRrRRrRK....
KRrRRrRRKr...
.KrRRrRK..rr.
..KKKKK.....r
`)

/** 魚 */
export const FISH = grid(`
...KKKK...KK
.KKBBBBKKKBK
KBKBBBBbBBbK
KBBBBBbBBBbK
.KKBBBBKKKBK
...KKKK...KK
`)

/** 記録の紙 */
export const PAPER = grid(`
KKKKKKKK..
KWWWWWWKK.
KWWWWWWKKK
KWWGWWWWWK
KWGWGWWGWK
KGWWWGGWGK
KWWWWWWWWK
KWwwwwwwWK
KWWWWWWWWK
KWwwwwWWWK
KWWWWWWWWK
KKKKKKKKKK
`)

/** 箱 */
export const BOX = grid(`
KKKKKKKKKKKKKKKKKKKK
KLLLLLLLLLLLLLLLLLLK
KKKKKKKKKKKKKKKKKKKK
.KNNNNNNNLLNNNNNNNK.
.KNNNNNNNLLNNNNNNNK.
.KNNNNNNNNNNNNNNNNK.
.KNNNNNNNNNNNNNNNNK.
.KnnnnnnnnnnnnnnnnK.
.KKKKKKKKKKKKKKKKKK.
`)

/** お茶 */
export const CUP = grid(`
KKKKKKKKK..
KnnnnnnnKK.
KWWWWWWWK.K
KWRWRWWWK.K
KWRRRWWWKK.
KWWRWWWWK..
.KWWWWWK...
..KKKKK....
`)

export const STEAM = grid(`
D..D
.D.D
D..D
`)

/** ハート */
export const HEART = grid(`
R.R
RRR
.R.
`)

/** ？のふきだし */
export const QUESTION = grid(`
.KKKKKKK.
KWVVVVWWK
KWWWWVWWK
KWWWVVWWK
KWWWVWWWK
KWWWWWWWK
KWWWVWWWK
.KKKKKKK.
.KK......
`)

/** 時計 */
export const CLOCK = grid(`
..KKKKK..
.KWWKWWK.
KWWWKWWWK
KWWWKWWWK
KWWWKKKWK
KWWWWWWWK
.KWWWWWK.
..KKKKK..
`)

/** 花 */
export const FLOWER = grid(`
.F.
FYF
.F.
.G.
`)

/** 寝息 */
export const Z = grid(`
VVVV
..V.
.V..
VVVV
`)

export const Z_SMALL = grid(`
VVV
.V.
VVV
`)

/** 足あと */
export const PAWPRINT = grid(`
..D.D..
D.D.D.D
D.....D
..DDD..
.DDDDD.
.DD.DD.
`)
