import { describe, expect, it } from 'bun:test'
import { CONTENT_SECURITY_POLICY, createNonce, pagePolicy } from './csp'

describe('CONTENT_SECURITY_POLICY', () => {
  it('ほかのサイトへは送らず読まない。許すのは自分のサイトのスクリプト（Service Worker も）と送り先だけ', () => {
    expect(CONTENT_SECURITY_POLICY).toBe(
      "default-src 'none'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    )
  })
})

describe('pagePolicy', () => {
  it('ページでは、フォーム送信と外部接続を禁止し、nonce の付いた <style> だけを許す', () => {
    expect(pagePolicy('abc')).toBe(
      "default-src 'none'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; style-src 'nonce-abc'",
    )
  })
})

describe('createNonce', () => {
  it('16 バイトの乱数を base64 にし、呼ぶたびに変わる', () => {
    const nonces = new Set(Array.from({ length: 20 }, createNonce))
    expect(nonces.size).toBe(20)
    for (const nonce of nonces) expect(atob(nonce)).toHaveLength(16)
  })
})
