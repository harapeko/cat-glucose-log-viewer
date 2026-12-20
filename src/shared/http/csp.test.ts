import { describe, expect, it } from 'bun:test'
import { CONTENT_SECURITY_POLICY, createNonce, pagePolicy } from './csp'

describe('CONTENT_SECURITY_POLICY', () => {
  it('ほかのサイトへは送らず読まない。許すのは自分のサイトのスクリプト（Service Worker も）・送り先・画像だけ', () => {
    expect(CONTENT_SECURITY_POLICY).toBe(
      "default-src 'none'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; img-src 'self'",
    )
  })
})

describe('pagePolicy', () => {
  it('記録を見るページでは、画像も含めて通信とフォーム送信を禁止し、nonce の付いた <style> と埋め込みの画像だけを許す', () => {
    expect(pagePolicy('abc')).toBe(
      "default-src 'none'; script-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; style-src 'nonce-abc'; img-src data:",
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
