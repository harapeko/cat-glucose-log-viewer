// 読み込んだ元の CSV はこのタブのメモリだけに置く。
// 置くのは最新の CSV 1つ（latest）と、置き換える前の確認を待つ CSV 1つ（pending）だけ。

/** latest: 今の記録の CSV / pending: 置き換える前の確認を待つ CSV */
export type CsvSlot = 'latest' | 'pending'

export type CsvStore = {
  /** 残してある CSV の中身。まだなければ undefined */
  load: (slot?: CsvSlot) => Promise<string | undefined>
  /** CSV の中身を残す（前のものは置き換える） */
  save: (text: string, slot?: CsvSlot) => Promise<void>
  /** 1つの CSV を消す */
  remove: (slot: CsvSlot) => Promise<void>
  /** このタブの CSV をすべて消す */
  clear: () => Promise<void>
}

/** ページごとに作る。再読み込みや別のタブで開いたときには引き継がない */
export const memoryCsvStore = (initial?: string): CsvStore & { close: () => void } => {
  let texts: Map<CsvSlot, string> | undefined = new Map<CsvSlot, string>(
    initial === undefined ? [] : [['latest', initial]],
  )
  return {
    load: async (slot = 'latest') => texts?.get(slot),
    save: async (text, slot = 'latest') => {
      texts?.set(slot, text)
    },
    remove: async (slot) => {
      texts?.delete(slot)
    },
    clear: async () => {
      texts?.clear()
    },
    // ページを離れてから読み込みが完了しても、記録を置き直さない。
    close: () => {
      texts = undefined
    },
  }
}
