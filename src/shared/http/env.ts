import type { Dictionary } from '../i18n/dictionary'
import type { Records } from '../store/records'

/**
 * 全ルートで共有する Hono の型。c.var.dictionary で画面の文言を、c.var.records で CSV の置き場所から読んだ記録を読む。
 * c.var.nonce は、このレスポンスの CSP で <style> を許す nonce
 */
export type AppEnv = {
  // 内部のフォームに限り、ブラウザが Request に設定できない Origin をタブから渡す。
  Bindings: { pageOrigin?: string }
  Variables: {
    dictionary: Dictionary
    records: Records
    nonce: string
  }
}
