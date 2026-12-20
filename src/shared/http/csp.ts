// 初回だけ登録用のスクリプトと Service Worker を同じサイトから読み込む。
// CSV を選ぶ画面ではフォーム送信も fetch もブラウザに禁止させる。
const policy = (connect: string) =>
  `default-src 'none'; script-src 'self'; connect-src ${connect}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`

/** 記録を置かない静的なページ。画像は、検索結果とタブに出るアイコンのためだけに、このサイトのものを許す */
export const CONTENT_SECURITY_POLICY = `${policy("'self'")}; img-src 'self'`

// 初回の静的配信と Service Worker からの応答で、参照元と MIME 型の扱いを揃える。
export const COMMON_HEADERS = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
}

export const STATIC_HEADERS = { 'Content-Security-Policy': CONTENT_SECURITY_POLICY, ...COMMON_HEADERS }

/** 記録を見る画面。ページを開くたびに発行する nonce を持つ CSS と、HTML に埋め込んだ画像（タブのアイコン。通信しない）だけを許す。 */
export const pagePolicy = (nonce: string): string => `${policy("'none'")}; style-src 'nonce-${nonce}'; img-src data:`

/** nonce に使う乱数のバイト数（128 ビット） */
const NONCE_BYTES = 16

export const createNonce = (): string =>
  btoa(String.fromCodePoint(...crypto.getRandomValues(new Uint8Array(NONCE_BYTES))))
