import { expect, test } from '@playwright/test'
import { CONTENT_SECURITY_POLICY, pagePolicy } from '../src/shared/http/csp'
import { openImport } from './support/navigation'

test('CSP は最初のページと Service Worker のページの両方に付き、nonce の付いた CSS だけを使い、ほかのサイトへの送信を止める', async ({
  page,
}) => {
  const violations: string[] = []
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) violations.push(message.text())
  })
  const policies: (string | undefined)[] = []
  page.on('response', (response) => {
    if (response.request().isNavigationRequest()) policies.push(response.headers()['content-security-policy'])
  })

  await page.goto('/')
  await expect(page.getByText('まだ記録がありません')).toBeVisible()
  // 置き場所が返す最初のページと、開き直したあと Service Worker が返すページ（こちらは CSS の nonce つき）
  // ブラウザは nonce の属性を読ませない（空になる）ので、nonce のプロパティで読む
  const nonce = String(await page.evaluate("document.querySelector('style#hono-css').nonce"))
  expect(nonce).toBeTruthy()
  expect(policies).toEqual([CONTENT_SECURITY_POLICY, pagePolicy(nonce)])
  await openImport(page)
  expect(await page.evaluate("document.querySelector('style#hono-css').nonce")).toBe(nonce)
  expect(violations).toEqual([])
  // nonce で許した CSS が効いている
  expect(await page.evaluate('getComputedStyle(document.body).backgroundColor')).toBe('rgb(255, 255, 255)')

  // CSV を選べる画面では同じサイトへの fetch も禁止する
  const local = await page.evaluate(`new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true })
    fetch('/import', { method: 'POST', body: 'x' }).catch(() => {})
  })`)
  expect(local).toBe('connect-src')

  // 画像は、HTML に埋め込んだタブのアイコンだけを許す。自分のサイトの画像も読ませない（URL に記録を付けて送れてしまうため）
  const images = await page.evaluate(`(async () => {
    const load = (src) => new Promise((resolve) => {
      const image = new Image()
      image.onload = () => resolve('読めた')
      image.onerror = () => resolve('止めた')
      image.src = src
    })
    return [await load(document.querySelector('link[rel="icon"]').href), await load('/images/icon.png')]
  })()`)
  expect(images).toEqual(['読めた', '止めた'])

  // ほかのサイトへの fetch は、ブラウザが CSP で止める（通信の前に止まるので、どこへも届かない）
  const violated = await page.evaluate(`new Promise((resolve) => {
    document.addEventListener('securitypolicyviolation', (event) => resolve(event.effectiveDirective), { once: true })
    fetch('https://example.invalid/').catch(() => {})
  })`)
  expect(violated).toBe('connect-src')
})
